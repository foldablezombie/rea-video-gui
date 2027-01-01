#![cfg_attr(all(windows, not(debug_assertions)), windows_subsystem = "windows")]

mod picker;

use std::{
    env,
    error::Error,
    io::{BufRead, BufReader},
    path::{Path, PathBuf},
    process::{Command, Stdio},
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc,
    },
    thread,
};
use tauri::{DragDropEvent, Manager, RunEvent, Url, WebviewUrl, WebviewWindowBuilder, WindowEvent};

type Result<T> = std::result::Result<T, Box<dyn Error>>;

fn payload() -> Result<PathBuf> {
    let exe = env::current_exe()?;
    let base = exe.parent().ok_or("missing executable directory")?;
    #[cfg(target_os = "macos")]
    let base = &base.parent().ok_or("invalid .app")?.join("Resources");
    Ok(base.to_owned())
}

fn worker(root: &Path) -> Command {
    let exe = if cfg!(windows) {
        "runtime/python.exe"
    } else {
        "runtime/bin/python3.12"
    };
    let mut command = Command::new(root.join(exe));
    command
        .current_dir(root)
        .args(["-I", "-B", "-X", "utf8", "app/launch.py"])
        .args(
            env::args_os()
                .skip(1)
                .filter(|a| !a.to_string_lossy().starts_with("-psn_")),
        );
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(0x08000000);
    }
    command
}

fn editor_url(line: &str) -> Result<Url> {
    let value = line
        .trim()
        .strip_prefix(concat!("rea-video-gui ", env!("CARGO_PKG_VERSION"), "  "))
        .ok_or("no editor address")?;
    let url = Url::parse(value)?;
    let token = url.path().trim_matches('/');
    if url.scheme() != "http"
        || url.host_str() != Some("127.0.0.1")
        || url.port().is_none()
        || !url.username().is_empty()
        || url.password().is_some()
        || token.len() != 36
        || !token.bytes().all(|b| b.is_ascii_hexdigit())
        || !url.path().ends_with('/')
    {
        return Err("invalid editor address".into());
    }
    Ok(url)
}

fn allow_page(base: &Url, next: &Url) -> bool {
    if next.origin() != base.origin() {
        return false;
    }
    match next.path().strip_prefix(base.path()) {
        Some("") => true,
        Some(s) => {
            s.len() == 21
                && s.ends_with('/')
                && s.as_bytes()[..20].iter().all(|b| b.is_ascii_hexdigit())
        }
        None => false,
    }
}

// Pass dropped folders as paths. Keep them as
// JSON data even when its name contains quotes, backslashes or newlines.
fn drop_script(paths: &[PathBuf]) -> String {
    let args = match paths {
        [p] if p.is_absolute() && (p.is_dir() || (p.is_file() &&
            matches!(p.extension().and_then(|x| x.to_str()).unwrap_or("").to_ascii_lowercase().as_str(),
                     "mp4" | "mov" | "m4v" | "webm" | "mkv"))) => serde_json::json!([p.to_str()]),
        [_] => serde_json::json!([null]),
        _ => serde_json::json!([]),
    };
    format!("window.reaDrag?.('drop', {args})")
}

// Only a real system drop can supply bytes. The page cannot request arbitrary paths.
fn media_drop(paths: &[PathBuf]) -> String {
    use base64::Engine;
    use std::io::Read;
    const LIMIT: u64 = 12 * 1024 * 1024;
    if let [path] = paths {
        let ext = path.extension().and_then(|x| x.to_str()).unwrap_or("").to_ascii_lowercase();
        if path.is_absolute() && path.is_file() && matches!(ext.as_str(), "jpg" | "jpeg" | "png") {
            let mut bytes = Vec::new();
            let valid = std::fs::File::open(path)
                .and_then(|f| f.take(LIMIT + 1).read_to_end(&mut bytes))
                .is_ok() && bytes.len() as u64 <= LIMIT;
            let data = if valid { base64::engine::general_purpose::STANDARD.encode(bytes) } else { String::new() };
            return format!("window.reaImageDrop?.('{ext}','{data}')");
        }
    }
    drop_script(paths)
}

fn run() -> Result<()> {
    let mut cmd = worker(&payload()?);
    if env::args_os().skip(1).any(|a| {
        ["--version", "--self-test", "--no-browser", "--help", "-h"]
            .iter()
            .any(|s| a == *s)
    }) {
        let status = cmd.status()?;
        std::process::exit(status.code().unwrap_or(1));
    }
    let mut child = cmd
        .arg("--no-browser")
        .env("REA_GUI_DESKTOP", "1")
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .spawn()?;
    // Keep the pipe alive until the native process exits. Child::wait would
    // otherwise close stdin, and the orphan guard would shut down immediately.
    let _lifetime = child.stdin.take().ok_or("missing parent pipe")?;
    let mut out = BufReader::new(child.stdout.take().ok_or("missing output")?);
    let mut line = String::new();
    out.read_line(&mut line)?;
    let url = editor_url(&line)?;
    let allowed = url.clone();
    let loaded = Arc::new(AtomicBool::new(false));
    let ready = loaded.clone();
    let app = tauri::Builder::default()
        .manage(picker::Session::new(url.clone()))
        .invoke_handler(tauri::generate_handler![picker::pick_path])
        .setup(move |app| {
            // Grant only the chooser command to this instance's loopback editor.
            app.add_capability(tauri::ipc::CapabilityBuilder::new("native-picker")
                .window("main").local(false)
                .remote(format!("{}/*",url.origin().ascii_serialization()))
                .permission("allow-pick-path"))?;
            let handle = app.handle().clone();
            thread::spawn(move || {
                let success = child.wait().is_ok_and(|s| s.success());
                handle.exit(if success { 0 } else { 1 });
            });
            let builder = WebviewWindowBuilder::new(app, "main", WebviewUrl::External(url))
                .title(concat!("rea-video-gui ", env!("CARGO_PKG_VERSION")))
                .inner_size(1320.0, 820.0)
                .min_inner_size(900.0, 600.0)
                .center()
                .on_document_title_changed(|w, title| {
                    #[cfg(feature = "smoke-test")]
                    if title.starts_with("Test failure:") {
                        eprintln!("{title}");
                        w.app_handle().exit(1);
                    }
                    if !title.is_empty() {
                        let _ = w.set_title(&title);
                    }
                })
                .on_navigation(move |next| allow_page(&allowed, next))
                .initialization_script(
                    "Object.defineProperty(window,'__REA_DESKTOP__',{value:true});",
                )
                .on_page_load(move |_, payload| {
                    ready.store(
                        matches!(payload.event(), tauri::webview::PageLoadEvent::Finished),
                        Ordering::Release,
                    );
                });
            // The local control client often covers the editor during replay.
            // Keep WebKit servicing the existing command queue in that case.
            #[cfg(target_os = "macos")]
            let builder = builder.background_throttling(
                tauri::utils::config::BackgroundThrottlingPolicy::Disabled,
            );
            #[cfg(feature = "smoke-test")]
            let builder = {
                let root = PathBuf::from(env::var_os("REA_SMOKE_ROOT").expect("test workspace"));
                let single = root.join("Maru's & 원본");
                let many = root.join("many");
                let setup = format!(
                    "window.smokePath={};window.smokeOne=()=>{};window.smokeMany=()=>{};window.smokeMovie=()=>{};",
                    serde_json::json!(single),
                    drop_script(&[single.clone()]),
                    drop_script(&[many]),
                    drop_script(&[single.join("raw.mp4")])
                );
                builder
                    .initialization_script(setup)
                    .initialization_script(include_str!("smoke.js"))
            };
            let window = builder.build()?;
            let web = window.clone();
            window.on_window_event(move |event| match event {
                WindowEvent::DragDrop(evt) => {
                    let script = match evt {
                        DragDropEvent::Enter { .. } => "window.reaDrag?.('enter')".to_string(),
                        DragDropEvent::Leave => "window.reaDrag?.('leave')".to_string(),
                        DragDropEvent::Drop { paths, .. } => media_drop(paths),
                        _ => return,
                    };
                    let _ = web.eval(&script);
                }
                WindowEvent::CloseRequested { api, .. } if loaded.load(Ordering::Acquire) => {
                    if web.eval("quitEditor(true).catch(error)").is_ok() {
                        api.prevent_close();
                    }
                }
                _ => {}
            });
            Ok(())
        })
        .build(tauri::generate_context!())?;
    app.run(|handle, event| match event {
        #[cfg(target_os = "macos")]
        RunEvent::Reopen { .. } => {
            if let Some(w) = handle.get_webview_window("main") {
                let _ = w.unminimize();
                let _ = w.show();
                let _ = w.set_focus();
            }
        }
        RunEvent::ExitRequested {
            code: None, api, ..
        } => {
            if let Some(w) = handle.get_webview_window("main") {
                if w.close().is_ok() {
                    api.prevent_exit();
                }
            }
        }
        _ => {}
    });
    Ok(())
}

fn main() {
    if let Err(e) = run() {
        eprintln!("rea-video-gui: {e}");
        std::process::exit(1);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn navigation_stays_with_editor() {
        let line = concat!(
            "rea-video-gui ",
            env!("CARGO_PKG_VERSION"),
            "  http://127.0.0.1:54219/012345678901234567890123456789012345/?lang=ko"
        );
        let url = editor_url(line).unwrap();
        assert!(allow_page(&url, &url));
        assert!(allow_page(
            &url,
            &url.join("0123456789abcdef0123/?lang=fr").unwrap()
        ));
        for bad in [
            "../",
            "media",
            "file:///etc/",
            "http://127.0.0.1:54220/",
            "https://example.org/",
        ] {
            assert!(!allow_page(&url, &url.join(bad).unwrap()));
        }
        assert!(editor_url(&line.replace("127.0.0.1", "localhost.example")).is_err());
    }

    #[test]
    fn only_one_absolute_directory() {
        let cwd = env::current_dir().unwrap();
        assert!(drop_script(&[cwd.clone()]).contains("drop"));
        assert!(drop_script(&[cwd.join("Cargo.toml")]).contains("[null]"));
        assert!(drop_script(&[PathBuf::from(".")]).contains("[null]"));
        assert!(drop_script(&[cwd.clone(), cwd]).contains("[]"));
    }
}
