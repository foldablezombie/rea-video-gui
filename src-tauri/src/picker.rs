// One user-selected path, passed as data. No file reads or arbitrary starting paths via IPC.
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{Url, WebviewWindow};
use tokio::sync::oneshot;

type Choice = Result<Option<PathBuf>, String>;
type Reply = oneshot::Sender<Choice>;
pub struct Session {
    base: Url,
    busy: AtomicBool,
}
impl Session {
    pub fn new(base: Url) -> Self {
        Self {
            base,
            busy: AtomicBool::new(false),
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq)]
enum Mode {
    Project,
    Folder,
    Video,
    Save,
}
impl Mode {
    fn parse(s: &str) -> Result<Self, String> {
        match s {
            "project" => Ok(Self::Project),
            "folder" => Ok(Self::Folder),
            "video" => Ok(Self::Video),
            "save" => Ok(Self::Save),
            _ => Err("invalid selection mode".into()),
        }
    }
}

#[tauri::command]
pub async fn pick_path(
    window: WebviewWindow,
    session: tauri::State<'_, Session>,
    mode: String,
) -> Result<Option<String>, String> {
    let mode = Mode::parse(&mode)?;
    let page = window.url().map_err(|e| e.to_string())?;
    if window.label() != "main" || !super::allow_page(&session.base, &page) {
        return Err("invalid editor".into());
    }
    if session.busy.swap(true, Ordering::AcqRel) {
        return Ok(None);
    }
    let (tx, rx) = oneshot::channel();
    let owner = window.clone();
    let result = match window.run_on_main_thread(move || present(&owner, mode, tx)) {
        Ok(()) => rx.await.unwrap_or_else(|_| Err("picker closed".into())),
        Err(e) => Err(e.to_string()),
    };
    session.busy.store(false, Ordering::Release);
    let Some(path) = result? else { return Ok(None) };
    if !path.is_absolute() {
        return Err("invalid selection".into());
    }
    path.into_os_string()
        .into_string()
        .map(Some)
        .map_err(|_| "invalid path encoding".into())
}

#[cfg(target_os = "macos")]
fn present(window: &WebviewWindow, mode: Mode, tx: Reply) {
    use objc2::MainThreadMarker;
    use objc2_app_kit::{NSModalResponseCancel, NSModalResponseOK, NSOpenPanel, NSWindow};
    use objc2_foundation::{NSArray, NSString};
    let (Some(main), Ok(ptr)) = (MainThreadMarker::new(), window.ns_window()) else {
        let _ = tx.send(Err("missing native window".into()));
        return;
    };
    // Tauri owns this NSWindow and the sheet is attached on its main thread.
    let owner = unsafe { &*ptr.cast::<NSWindow>() };
    let panel = NSOpenPanel::openPanel(main);
    panel.setCanChooseDirectories(mode != Mode::Video);
    panel.setCanChooseFiles(matches!(mode, Mode::Video | Mode::Project));
    panel.setAllowsMultipleSelection(false);
    panel.setCanCreateDirectories(mode == Mode::Save);
    if matches!(mode, Mode::Video | Mode::Project) {
        let extensions = ["mp4", "mov", "m4v", "webm", "mkv"].map(NSString::from_str);
        #[allow(deprecated)]
        panel.setAllowedFileTypes(Some(&NSArray::from_retained_slice(&extensions)));
    }
    let chosen = panel.clone();
    let reply = std::cell::RefCell::new(Some(tx));
    let done = block2::RcBlock::new(move |code: isize| {
        if let Some(tx) = reply.take() {
            let result = if code == NSModalResponseOK {
                chosen
                    .URL()
                    .and_then(|url| url.to_file_path())
                    .map(Some)
                    .ok_or_else(|| "invalid selection".into())
            } else if code == NSModalResponseCancel {
                Ok(None)
            } else {
                Err("native dialog unavailable".into())
            };
            let _ = tx.send(result);
        }
    });
    panel.beginSheetModalForWindow_completionHandler(owner, &done);
    #[cfg(feature = "smoke-test")]
    {
        use objc2_foundation::NSObjectNSDelayedPerforming;
        // AppKit may still be attaching the sheet during the first cancellation.
        // Retries target only this test panel, never the focused application.
        for delay in [0.75, 2.0, 4.0] {
            unsafe {
                panel.performSelector_withObject_afterDelay(objc2::sel!(cancel:), None, delay)
            };
        }
    }
}

#[cfg(target_os = "linux")]
fn present(window: &WebviewWindow, mode: Mode, tx: Reply) {
    use gtk::{prelude::*, FileChooserAction, FileChooserNative, FileFilter, ResponseType};
    let Ok(owner) = window.gtk_window() else {
        let _ = tx.send(Err("missing native window".into()));
        return;
    };
    let action = if mode == Mode::Video {
        FileChooserAction::Open
    } else {
        FileChooserAction::SelectFolder
    };
    let dialog = FileChooserNative::new(None, Some(&owner), action, None, None);
    dialog.set_modal(true);
    dialog.set_local_only(true);
    dialog.set_create_folders(mode == Mode::Save);
    if mode == Mode::Video {
        let filter = FileFilter::new();
        filter.set_name(Some("MP4 / MOV / M4V / WEBM / MKV"));
        for pattern in [
            "*.[mM][pP]4",
            "*.[mM][oO][vV]",
            "*.[mM]4[vV]",
            "*.[wW][eE][bB][mM]",
            "*.[mM][kK][vV]",
        ] {
            filter.add_pattern(pattern);
        }
        dialog.add_filter(filter);
    }
    let selected = if dialog.run() == ResponseType::Accept {
        dialog.filename()
    } else {
        None
    };
    dialog.hide();
    let _ = tx.send(Ok(selected));
}

#[cfg(windows)]
fn present(window: &WebviewWindow, mode: Mode, tx: Reply) {
    use windows::core::{w, HRESULT};
    use windows::Win32::{Foundation::ERROR_CANCELLED, System::Com::*, UI::Shell::*};
    fn choose(
        owner: windows::Win32::Foundation::HWND,
        mode: Mode,
    ) -> windows::core::Result<Option<PathBuf>> {
        // WebView2 initializes COM in the main STA. The dialog owns the selected item.
        unsafe {
            let dialog: IFileOpenDialog =
                CoCreateInstance(&FileOpenDialog, None, CLSCTX_INPROC_SERVER)?;
            let mut flags = dialog.GetOptions()? | FOS_FORCEFILESYSTEM | FOS_PATHMUSTEXIST;
            if mode == Mode::Video {
                flags |= FOS_FILEMUSTEXIST;
                dialog.SetFileTypes(&[Common::COMDLG_FILTERSPEC {
                    pszName: w!("MP4 / MOV / M4V / WEBM / MKV"),
                    pszSpec: w!("*.mp4;*.mov;*.m4v;*.webm;*.mkv"),
                }])?;
            } else {
                flags |= FOS_PICKFOLDERS;
            }
            dialog.SetOptions(flags)?;
            if let Err(e) = dialog.Show(Some(owner)) {
                if e.code() == HRESULT::from_win32(ERROR_CANCELLED.0) {
                    return Ok(None);
                }
                return Err(e);
            }
            let path = dialog.GetResult()?.GetDisplayName(SIGDN_FILESYSPATH)?;
            let text = path.to_string();
            CoTaskMemFree(Some(path.0.cast()));
            Ok(Some(PathBuf::from(text?)))
        }
    }
    let result = window
        .hwnd()
        .map_err(|e| e.to_string())
        .and_then(|hwnd| choose(hwnd, mode).map_err(|e| e.to_string()));
    let _ = tx.send(result);
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn only_known_modes() {
        for m in ["project", "folder", "video", "save"] {
            assert!(Mode::parse(m).is_ok())
        }
        for m in ["", "/tmp", "open", "folder/.."] {
            assert!(Mode::parse(m).is_err())
        }
    }
}
