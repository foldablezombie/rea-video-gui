# rea-video-gui 0.2 · User guide

[← README](../../README.md)

**English** · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

Edit ordinary video and REA Video breakdowns locally, then save shot-by-shot directions for an agent. The package includes Python, Pillow, PyYAML. No account, API key, REA Video or Capsule Cinema installation is required.

Download the archive for your system from [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2). Extract it completely and keep the launcher with its folders. Install [FFmpeg](https://ffmpeg.org/download.html) with FFprobe and make both commands available on your PATH.

## Start the editor

Extract the whole archive and keep its contents together. Launch the executable to open a dedicated Tauri 2 editor window. Windows packages are unsigned and macOS uses a local signature.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

Save before closing the window. On Mac, click the Dock icon to restore it. Use **⏻** to quit. For browser mode, run the launcher with `--no-browser` in a terminal and open its private local URL. Source launches via Python also use browser mode.

**The embedded WebView’s language preferences come first** on each new launch. The highest-ranked supported language wins. For example, pt-BR uses Portuguese and zh-TW uses Simplified Chinese. If detection fails, the interface uses English. Save before changing the language for this window or choosing Auto. Your choice affects new briefs and leaves your text and existing analysis intact.

## Open project

Drop a folder onto the start screen or Open folder. The desktop app opens the original without copying media. A single match opens immediately. For several matches, select one and click **Open**. To set a custom save location, expand the save options before dropping the folder. You can still click Browse or paste an absolute path.

Use the same source and save location to resume history. Browser mode still copies dropped files into `imports/`. Keep older copies for their separate history. The editor uses the same 0.1 project schema. To reopen an old imported copy, browse to that copy inside `imports/` and pick the same save location.

- MP4, MOV, M4V and WebM playback depends on the browser. Prefer MP4 with H.264 and AAC. Without shot data the entire video is one shot.
- REA needs `VIDEO.md` or `package/VIDEO.md` v1 with its source. Shots come from `video/shots/01.md` or matching `work/ref.json`. The app reads `remake/intent.yaml`. Alternative base videos must match resolution, frame rate and frame count.
- Output search order is `output/flow`, `flow`, `out`, `output`. A matching `timeline.json` beside the video can supply an array of shots with `start` and `duration` in seconds.

## Edit and export

1. In `Settings` choose what to keep, change or remove for 15 elements. Describe each change. In `Cast` enter the old and new names and attach a reference.
2. Pick a shot or drag a time range. In `Scene` enter cast, props, action, dialogue and effects. For example, from 2 to 4 seconds use soap foam and have the character cup it in both hands.
3. Review `Frames`, set their status and copy the image and video prompts from `Prompt`. Compare the original and edit side by side, with a wipe or an overlay. Choose `Save handoff` to save instructions. The app does not upload files or call generation services.
4. In `Media` replace picture or sound independently, set volume, then use `Export range as MP4` or `Render & check`. Only actual media affects the MP4. Attach PNG/JPG, MP4/MOV or WAV/MP3/M4A up to 150 MB each. Short clips hold their last frame or end in silence. Checks cover frames, size, rate, audio length and decoding.

### Timeline · Keyboard shortcuts

Time is minutes, seconds and frames. The end frame is excluded. R is read-only. Drag blocks to move and edges to trim. Clips on one track cannot overlap. Lock prevents edits and disabling excludes a track from the brief and render.

**R** REA source · **V1** Video edit · **C1** Cast · **P1** Props · **M1** Action · **K1** Frames · **T1** Dialogue · **S1** SFX · **A1** Audio

| Edit | Windows / Linux | macOS |
| --- | --- | --- |
| Play / Stop | Space | Space |
| Previous / next frame | ← → | ← → |
| Reverse / stop / play | J K L | J K L |
| First / last frame | I O | I O |
| Play selection | / | / |
| Split | Ctrl+B | ⌘B |
| Duplicate | Ctrl+D | ⌘D |
| Undo | Ctrl+Z | ⌘Z |
| Redo | Ctrl+Shift+Z | ⇧⌘Z |
| Save handoff | Ctrl+S | ⌘S |
| Delete block | Delete / Backspace | Delete / Backspace |
| Snap to edges | S | S |
| Zoom in / out | + / − | + / − |
| Fit | 0 | 0 |
| Keyboard shortcuts | Shift+/ | Shift+/ |

Press Esc to exit a text field. Repeat J or L for up to 4× speed. Hold Alt or Option while dragging to bypass snapping.

## History

Reopen the same source and save location for the latest version. Default projects are under `projects/<id>`. A custom location uses `rea-video-gui/<id>` and does not move history. Keep sources and attachments together. JSON only references media.

| OS | Save location |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

Give the agent the latest `HANDOFF.md`. Each `exports/<version>/` holds its own brief, `edit.json` and `remake/intent.yaml` with swaps and adapt. `adapt.at` starts an action. See edit.json for its end and frame range. New actions replace existing ones starting within that range. `assets/` stores attachments and `renders/` stores MP4 and validation JSON.

Open a previous version or import JSON via `History`. Saving creates a new version. If another window saved first, download your JSON before reloading.

**Native JSON export** writes an editable snapshot to the project data folder under `downloads/` and displays its path. The existing handoff and its version stay unchanged.

## From REA Video to Capsule Cinema

![The editor with source shot 11 selected, side-by-side previews, the REA inspector and a multitrack timeline.](../assets/editor.png)

*v0.1* · Select a shot on the left to read its **REA** notes on the right. Use **Compare** to check a replacement against the source and the tracks below to set its range.

[REA Video](https://github.com/JuneYaooo/rea-video) identifies shots and measures timing. **rea-video-gui** records your changes against that timeline. You or your agent then pass the files to [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) to plan production, assemble clips and check the result. Saving in the editor leaves the analysis package untouched. It never starts a generation job.

### 1. Change one action at 20–29 seconds

1. **Reuse a breakdown.** If you have `Remake257/package/VIDEO.md`, browse to `Remake257` and select **REA Video**. For a new reference, run `rea-video decompose ref.mp4 -o episode/package --lang en` with REA Video installed. Review the cuts. Keep the matching source video beside `VIDEO.md`, along with `video/shots/` and `breakdown.json`.
2. In **Settings**, keep the drawing style, framing and editing rhythm. Use **Cast** for a film-wide swap such as replacing the lead with Maru the sheep. Attach a character reference. Keep changes that apply to just one scene on the timeline.
3. Set the same range on **P1 Props** and **M1 Action**. Enter “Replace the cracker with shampoo foam” and “The puppy passes the foam to Maru, who gently massages the cat’s scalp.” Check the pose and hand placement on **K1 Frames**, then **Save handoff**.
4. Choose **History → Copy agent request**. Its `HANDOFF.md` points to the matching `edit.json` and `remake/intent.yaml`. Global replacements go in `swaps`. An `adapt.at` value is a start time on the source clock. Frame alignment can turn 20 seconds into 19.986633. Use the frame ranges in `edit.json` for exact boundaries, excluding the end frame.

**Example request for an agent** · Replace both paths.

> Read [path to HANDOFF.md] and [path to the analysis package]. Work on a copy. Apply the cast list throughout, but limit the foam and massage to the ranges in edit.json. Check both joins. Show me the keyframe plan, affected generation units and estimated calls. Wait for approval before uploading files or making paid calls.

### 2. Preview the production plan

For manual use, put `rea-video` on PATH and activate Capsule Cinema’s Python 3.12 environment in its installation directory. These examples use a macOS or Linux shell. **Copy the entire analysis package** to a fresh workspace. Set `PKG` to the directory containing the copied `VIDEO.md`. The GUI’s `exports/` folder contains only editing instructions and references.

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

Review missing inputs and flagged shots in `brief/remake_brief.md` and check `brief/recipe_options.md` for a suitable recipe. For the general workflow below, first compare the exported `remake/intent.yaml` with `$PKG/remake/intent.yaml`. Copy it there if absent. Otherwise merge `swaps`, `adapt` and `notes` into the working copy. Check model settings and image paths.

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

If planning stops at a reference limit, reduce the number or duration of references in that unit. Only if you can forgo video guidance, replace the first line with `rea-video plan "$PKG" --video-ref none &&`. This removes the source video from the model’s reference inputs.

`prepare` creates `remake/jobs.json` and `remake/handoff.json`. The dry run lists jobs without calling a model. **A generation unit can span several shots.** Match unit IDs to the requested range before running anything. A 20–29 second edit can still produce a plan for the entire film. Call counts are not prices.

### 3. Supply clips, assemble and check

- **Already have clips?** Attach them in **Media** and use **Render & check** for a local edit. For Capsule Cinema assembly, map source shot numbers to absolute paths in `$PKG/remake/mine.json`. A single replacement for shot 11 looks like `{"results":{"11":{"video":"/media/shot-11.mp4"}}}`.
- **Need new clips?** Confirm provider access, cost and uploads first. Only after approval, replace `--dry-run` in the `run` command with `--only G2`, substituting a real unit ID. Inspect one difficult unit before generating the other approved units.
- **Assembling in Capsule Cinema?** Run the command below. Check `remake/status.md` for shots that still use source placeholders. Watch `remake/compare.mp4` for changes in hands, foam and continuity across both cuts. `remake/remake.mp4` uses source audio, so check dialogue and effects separately.

```sh
python scripts/remake_reference.py assemble "$PKG"
```

## Source, command line and builds

From the source root use Python 3.12 with FFmpeg and FFprobe. Launchers accept `--version`, `--self-test` (sample video and HTTP), `--lang` (this launch), `--project "/absolute/path"` (one match) and `--no-browser` (print URL). On Mac run `rea-video-gui.app/Contents/MacOS/rea-video-gui`. Set `REA_GUI_DATA` for data storage. Translations live in `app/locales.json`.

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang en
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

For native builds, install stable Rust and the [Tauri prerequisites](https://v2.tauri.app/start/prerequisites/). Build on the target OS.

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
