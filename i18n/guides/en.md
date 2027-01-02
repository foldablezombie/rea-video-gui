# rea-video-gui 0.4.10 · User guide

[← README](../../README.md)

**English** · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

## Visual walkthrough

**[Download sample · ZIP](../assets/sample/Sail.zip)**

### 1 · Open water · 2–4 s

Extract the sample ZIP. Drop the **Daylight** folder onto the desktop window. If several matches appear, select `Sail.mp4` and click `Open`.

Select **Open water** on the left. In **Scene**, check that the shot runs from 2 to 4 seconds and enter the props and action.

[![Scene · Open water · 2–4 s · Props / Action](../assets/scene-en.png)](../assets/scene-en.png)

### 2 · Point

Click **◎ Point** under the video and circle the sun. Leave the circle unfilled. Enter the subject, replacement and instruction on the right.

**Replace what** · Sun　→　**Replace with** · Crescent moon

> Replace the sun with a crescent moon and add stars. Keep the boat on course.

[![Point · Sun → Crescent moon · 2–4 s](../assets/sketch-en.png)](../assets/sketch-en.png)

### 3 · Review request

Check only the layer you want to send and choose **Agent request**. Verify **1 edit · 2.00–4.00 s** and the instruction, then choose **Prepare edits**. Pending edits are saved as a version.

[![Review request · Sun → Crescent moon · 2–4 s](../assets/review-en.png)](../assets/review-en.png)

**Agent request** → **Prepare edits** → **Copy**

Paste the prompt, including the path to `request.json`, into a desktop AI assistant that can read your project folder. Review it and press send. Copying alone sends nothing.

### 0.4.10 · Quick actions `⌘K / Ctrl+K`

Open **☰** for settings, cast, advanced production and history. Choose a layer on the left, mark the video with the tools below it and write instructions in Properties on the right. Use **Text request** for changes that need no drawing. Use **Done** to apply and leave the sketch. **••• → Discard changes** reverts edits since the last apply. [Design notes in Korean](../../DESIGN.md)

**Save version** `⌘S / Ctrl+S` · ☑ **Agent request** → `request.json` · **Requests & results**

**Select range** · Bulk selection adds layers matching the current video. Check other sources individually and confirm them before copying. Reopen the same request to compare its returned candidate.

New marks and edited layers are checked automatically. Layers you uncheck stay excluded. **Select this sketch** covers the open sketch. **Select range** covers matching sketches in the range. When starting a separate sketch, check any earlier layers you want to send again.

### Compare versions and revise a shot

Choose **Advanced → Recipes → Compare versions**. Place the source or previous edit on the left and the version to review on the right. Play both together, inspect differences in mid-shot frames, or pick **Sketch this shot**. **Transfer a copy** opens an existing drawing on the new base for alignment review while keeping the original.

- In **Analysis & translation**, select shots, copy the request to a desktop assistant and refresh after the assistant writes the result. Cached shots are skipped by default.
- In **Approved rules**, review observations separately from instructions. Approve only the fields needed for a series, episode or shot. Series references can be reused on this computer.
- Select **?** for the six-step guide. The editor does not call external analysis or translation APIs.

Edit ordinary video and REA Video breakdowns locally, then save shot-by-shot directions for an agent. The package includes Python, Pillow, PyYAML. No account, API key, REA Video or Capsule Cinema installation is required.

Download the archive for your system from [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Extract it completely and keep the launcher with its folders. Install [FFmpeg](https://ffmpeg.org/download.html) with FFprobe and make both commands available on your PATH.

**[Local control](../../AGENTS.md)** · Enable control → Copy session ID  
An agent on this computer can read frames and edit status in this project, edit sketches and save changes. Manual input pauses automation. Switching projects or 15 minutes without requests ends the session.

**⚙ Preferences** · macOS `⌘,` · Windows / Linux `Ctrl+,`

General · Display language · Keyboard shortcuts · Sketch · Timeline · Agent instructions

### Using preferences

Open ⚙ from the folder dialog or editor. Apply saves settings on this computer. Cancel discards pending changes. Project rules remain in the project settings. General can reopen the last project and restore the playhead. Periodic recovery is off by default. Enter 30 to save changes every 30 seconds or 0 to turn it off. Sketch backups continue independently. Only a manual handoff creates an export.

Search by action or key, click a binding and press the new combination. Esc cancels recording. Save a named preset or exchange a JSON keymap through the local downloads folder. In Sketch, set the brush, pin size, first-stroke prompt and scope for new layers. In Timeline, adjust snapping, track height, time units and previews.

You can assign `$rea-video`, `$capsule-cinema` or both in sequence. A canvas request includes the selected current layers. A history request describes changes from the previous save.

## 0.4.10 · Remake with a desktop assistant

**Desktop file picker** · On startup and via **Open folder**, use the system dialog. On macOS you can pick a project folder or a video together in one dialog. Windows and Linux default to folder selection. Choose **▾ → Start with video** for a video file. A specified project or successful automatic resume opens directly.

Cancel at startup or use **▾** beside **Open folder** to reach recent projects, samples, drag and drop, manual paths and save location. Cancel while editing to return to the current project. The browser edition retains the built-in chooser.

The agent chooses skills and methods by default. In **Preferences → Agent instructions**, you can assign skills per stage or add shared instructions. A selection or desktop job copies a short prompt and one local `request.json` path. This file describes references, scope, delivery and approval gates. Paste the prompt into a desktop assistant with access to that path. Copying starts no work.

Open **Review analysis → Check files** to see review coverage and missing files. New jobs wait for `complete.json` after `VIDEO.md`. Review partial results before loading them or retry with a new job ID. Conditional files are shown separately.

Use **Analysis → Explore analysis** to search reports, shots and media. HTML previews show text and tables. **Save analysis ZIP → Copy ZIP path** preserves original reports and supported files under `analysis-exports/`, excluding the source movie and executables. Each new job retains its own `workflow/jobs/<id>/package/`. Manually linked packages stay in place. Back them up before moving or deleting them.

1. Choose **Start with video**, **Open project** or **Try sample**. Desktop drops reference the original. Browser drops create a local copy. **Desktop setup** checks the local Codex skills directory and FFmpeg.
2. Prepare a source analysis. Copy the request, paste it into a desktop chat with access to both local paths and send it yourself. Return to this project or reopen it from **Recent projects**. Select **Review analysis** and then **Load analysis**. You can also link another analysis folder.
3. In **Setup**, specify the goal, preservation rules and cast. Request a plan or go to production. Select a range and check the sketch marks to include, or describe a change in words.
4. Prepare a keyframe request and repeat the clipboard handoff. Compare the result and approve the still before requesting the clip. **Jobs** lists earlier results and retries. A video approval replaces whole frames in the requested interval and preserves audio.
5. **Export** renders and checks the current local edit. The app never sends a chat or calls a generation API. Check separate upload permissions and subscription costs in your desktop client.

The app watches each request folder under `workflow/jobs/`. It detects files, not remote progress. See [Desktop return formats](../../AGENTS.md). Results are validated before use. Media candidates are limited to 150 MB. MKV sources stay in place and use a local MP4 preview.


## Requests & results · 0.4.10

Open **Requests & results** to group layers from several frames or write a text-only request. Import selected plan items, compare a candidate with the source and current edit, then approve, reject or restore a decision.

**Import plan** → [review-plan.json](../assets/sample/review-plan.json) · **Compare results** → **Decision history**

Approving video replaces whole frames within this range. Audio stays unchanged.

Select a timeline range and optionally check cards. Open **Requests & results**, add a name and a direction, then link any overlapping layers. Suggested shots use local shot descriptions and timing. Choosing one updates the request range. **Save request** versions the entire project. **Copy request** prepares only this direction and its linked layers. Check warnings for old references, out-of-range anchors and similar masks. No automatic merge takes place.

Use **JSON · Copy** for a template with the project identity, frame range and layer IDs. Import selected rows from the agent’s plan. The sample plan fits the six-second Sail example. In **Compare results**, attach a matching PNG/JPEG at one frame or an MP4/MOV matching resolution, FPS and exact frame count (150 MB maximum). Check the intended request before attaching a result. Scrub the three panels and click an image to enlarge it. A keyframe approval changes one frame on the keyframe track. Clip approval changes V1 across the request range. Masks are guidance only. Use **Decision history** to revert a decision. Conflicting later edits block restoration.

## 0.4.10 · D / X / Enter

**Click a card to edit it. Use checkboxes to choose what to copy.** Opening a card keeps the other checkmarks. The arrows beside its name undo and redo changes to that item. Only the instruction is shared with the agent. The title stays in the editor.

1. Drag a range on the filmstrip. Point to the target, paint a mask or draw a motion arrow. Write the instruction on the right.
2. Use ◫ on a card to compare the original and current frame. Use ◩ to check the mask. Switching a sketch to a different video keeps its coordinates. Check all marks before copying.
3. Choose **Agent request** to check the range and instructions without saving. **Prepare edits** saves pending changes if needed and builds the request. Check the images. Expand the copy preview to edit the prompt, then copy and paste it into the desktop client. You can inspect other tabs and menus without applying the sketch or losing your notes and strokes. Choose **••• → Apply** to update the working copy without exporting a version. Open **▾ Copy options** beside **Agent request** to review all items or copy directly.

- Press **V** and click a stroke. Drag it to move it, or press **Delete** or **Backspace** while the dashed outline is visible to remove that stroke. The trash icon removes the whole edit on its row. Choose Undo or press **⌘Z / Ctrl+Z** to restore it.
- Press **B** for the pen or **E** for the eraser. Set the edit type on the right and press **Enter** to edit instructions in place. **↗** opens a floating editor. **◐** dims other edits.
- Use **Advanced tools** below the canvas to open the right panel. Pinned tools use two rows of icons. Open **Tool settings** for tracking and onion skinning. Use **Layer settings** on the right for groups, direction and frame assignment. The top **•••** menu contains **Delete entire sketch**.

**Add edit** · **Edit properties** · **Edit range** · **Work range** · **Hide empty tracks**

The project opens on one sketch canvas. Drag a range on the filmstrip. **D** selects the pen and **Esc** releases the tool without losing strokes. Click a card to resume a layer. Apply or copy selected edits and keep drawing on that layer. **Discard changes** reverts only changes since the last Apply. Expand Multitrack for the full timeline.

Use **Option/Alt + wheel** or **[ / ]** to resize the brush. Drag a number to reposition the pin without changing the mask. Click a number to edit the note. If the floating editor is open, click empty space to dismiss it without losing text. Press **Esc** or **Cancel** to restore the previous text and range. Under **•••**, enable **Open note after first stroke** for immediate entry.

Draw on the image before saving a sketch. Duplicating to the next frame applies the current edit to the working copy and retains your checkboxes. Press **⌘Z / Ctrl+Z** to return to the previous frame. Use Save to create a version.

The live preview updates while you type. Review the checked items or review all active items in the list. With no sketch open, the list covers the selected range. Closing this first review preserves your draft and checkboxes. **Prepare edits** opens the final prompt with the saved version and file paths.

**B** Pen · **E** Eraser · **P** Polygon · **M** Motion brush · **T** Text

**V** Select · **X** Replace · **Shift+B** Add · **Shift+E** Delete · **Shift+P** Protect · **Shift+M** Action · **Shift+T** Note

The bottom In and Out control the whole sketch. Use the inspector or drag a track edge to time one item. The lock prevents range edits. Click inside the range to set the frame. Shift-drag to preview, then use ↩ to return. In Compare, draw on the left for the original or on the right for the edit. Use **＋ Sketch** in Wipe, Overlay or Frames. A replacement shares one painted shape across the remove and add masks. Protection applies to all requests. Check other shots separately because previews do not track moving objects. Drop one PNG or JPEG up to 12 MB onto an active item. Name and save a set of keep options per project.

Preparing the final prompt saves any pending edits. Closing that final prompt keeps the saved version. Only selected items and common protection are sent to the request file. Confirm with **Copy**. The main Keyframes panel also offers direct copying for edits overlapping the selected range.

### Advanced tools and history

### Sketch workspace

- Choose a source, remake or result in the sketch header. Import a short clip with **＋** to align its first frame to the current position. Existing timeline clips use their V1 offset. Older sketches keep their original source.
- Zoom with the wheel, hold **Space** to pan, press **0** to fit. Use **B** for pen, **E** for eraser, **[** and **]** for size, **V** to move, **M** for motion brush and **R** for path. Draw a lasso with **L** or click polygon vertices with **P** and press **Enter**. Drag the selection, adjust angle and scale, then press **Enter** to apply or **Esc** to cancel.
- Give layers the same group name for shared visibility and locking. **⧉** duplicates a layer. **••• → Duplicate to next frame** copies a sketch forward by the frame step. **Before/after wipe** splits the background and overlay. Play motion to see a marker follow the path. The storyboard opens applied sketches in time order. Reopen the project to recover a local draft. Save version creates a confirmed version.
- Put each independent instruction in its own layer. In History, open a stage and check one or more edits and use **Copy selected edits**. Use **Select all** first to include the whole list. Review and edit the one-time text before copying. The request file at `requests/<version>/<selection>/request.json` includes selected instructions and shared protection. Keep custom templates free of unrelated directions. The original stage-wide copy button remains available.

### Drawing directions

1. Press **D** to arm the pen or choose a tool from the toolbar below the canvas. Click the timeline ruler to set the reference frame. Set In and Out in seconds. The end frame is exclusive.
2. Pick a type from **Add edit**. Choose the meaning of each layer separately from the display color. Paint removal and addition on separate layers. Protection wins overlaps. Hidden layers stay editable but are omitted from the handoff. Use the padlock to lock editing.
3. Place text and images, draw shapes or arrows, drag a pose onto the frame and move joints. Frame the camera start and end. Set duration, repeat, easing and movement before drawing motion strokes. Add a short note about the subject and intended action.
4. Onion skin overlays nearby frames and drawings. Region selection uses width as color tolerance. Track estimates a single translation to the next sampled frame using a small local patch. Review the draft before applying, especially for occlusion and rapid motion.
5. Apply as a direction at any intermediate frame or assign the composite as the first or last reference. Reopen a diamond on the D lane to adjust timing. Choose **Save version** to persist the edit. The editor never burns the annotations into the MP4.
6. Each `sketches/<id>/` contains the source, drawing, composite, visible layer images and `directions.json`. White marks the affected area in `mask.png` and protected area in `preserve.png`. These are guides for the agent.

### Stage-only requests

The first save compares against the initial project. Subsequent saves compare against the immediately preceding save. Choose the version and changed stage in History. The copied request identifies that stage file. Keep the baseline available to the agent. `changes.json` indexes the changed stages and `CHANGES.md` summarizes them. Only changed stages have files under `changes/`. Entries carry additions, edits, removals, old and new ranges, affected generation units and changed drawing layers. Asset paths are relative to their own export version. These requests scope the work without enforcing filesystem permissions. Full handoffs remain available.

### Specify what a sketch means

For a replacement, addition or removal, open the instruction editor. Under **Sketch meaning**, choose **Edit painted area only** for a mask, **Point to target** to identify a subject, or **Guide for new shape** for an outline. Earlier sketches retain their painted masks. Pointer and shape guides never become mask pixels.

Check the copy preview for analysis coverage and missing directions. Within the selected range, an explicit change overrides conflicting general keep rules. Protection masks and approval gates still apply. New requests link matching shot notes, frame images, camera and action details, and timed dialogue when available.

### Send only the sketch changes

**History → Changes → version → Sketch → Custom request**

Edit **Custom request**, check **Clipboard preview**, then choose **Copy change request**. The app copies the standard request, your text and the file path together. It remembers the text locally for each project and stage.

```text
{project} · {stage} · {units}
Apply only the revised sketch ranges. Keep the style and characters intact. Show the revised keyframes first and wait for my approval before uploading to Google Flow or generating video.
```

Copying remembers the text for this project and stage. Clear it to copy just the standard request.

`{project}` → Remake257 · `{stage}` → Sketch · `{units}` → G7, G8, G9, G10 · `{version}` → 20261230-105000-123456

Click a variable to insert it. The preview reflects the selected version. Missing units appear as `—`. Put precise bounds such as 20–29 seconds in **Direction** so a reusable template does not fix the time range. Click **Restore default** and copy again to remember the default. The full handoff button works separately.

New or edited text in **Direction** appears as `note` in `changes/sketch.json`. Unchanged notes may be omitted. Repeat essential constraints in chat. The clipboard contains a path, so the agent needs access to the file and baseline version.

### Give directions in plain language without a sketch

Give the agent an accessible project path. Specify the time range, action, what to keep and what to show first.

```text
In Remake257, replace the crackers with shampoo foam from 20 to 29 seconds. Have the puppy work up a lather and Maru massage the cat’s scalp. Keep the style, cast, framing and other footage intact. Show the keyframes first and wait for my approval before uploading or generating video.
```

## Production and review

1. Select a G block for source shots, evidence, flags, camera details, layers, transitions and available REA documents. The G lane uses `production_plan.units` from `breakdown.json`, then the G table in `video/remake.md`. S units are provisional shot markers when neither is available. A timed change spanning G7–G10 produces four clipped `adapt` entries. Read the exclusive end frame from `edit.json`.
2. In **Production → Remake settings**, select a model or enter its ID, mode, strategy and video and image references. Zero uses the model defaults. Capabilities reflect the packaged snapshot. Changes update the exported intent. Ask the agent to run `rea-video plan` and recheck the boundaries when replacing a plan.
3. In Frames, select either endpoint and assign a library image or import one. The pair shares one approval. A change clears it.
4. In **Recipes**, load installed presets, a `.capsule` directory or a `.video-capsule.zip`. Edit reusable structure, style, motion, audio, copy and QA rules. Saving creates a new draft preset and ZIP under `recipes/` in app data. Scripts and original package assets stay outside the new preset. Review for episode details and private content before sharing.
5. **Dry Run** previews the current unit map, estimated calls and constraints locally. An extra button runs the official Capsule Cinema `--dry-run` on existing `remake/jobs.json` when the default Codex installation and its virtual environment are available. The existing jobs file does not include unsaved changes. Neither operation starts paid generation.
6. Export all units, edited units or the inspector selection. Open `gemini/index.html` to copy Gemini and Nano Banana prompts. Every saved handoff includes `plan.json`, `prompts.draft.json` and `gemini/`. References point to local files. No automatic uploads.
7. Render and check adds black, freeze, silence, peak and transition review markers to `signals` in the MP4 sidecar JSON, with loudness and true peak. Times are relative to the output. Deliberate holds and silence can trigger review. Transition checks look for a scene change within 0.2 seconds of each reference cut.

## Start the editor

Extract the whole archive and keep its contents together. Launch the executable to open a dedicated Tauri 2 editor window. Windows packages are unsigned and macOS uses a local signature.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.4.10-linux-x64.tar.gz
cd rea-video-gui-0.4.10-linux-x64
./rea-video-gui
```

Save before closing the window. On Mac, click the Dock icon to restore it. Use **⏻** to quit. For browser mode, run the launcher with `--no-browser` in a terminal and open its private local URL. Source launches via Python also use browser mode.

A manual language choice persists across launches. Auto follows browser preferences and falls back to English. Save edits before switching.

## Open project

Cancel the system dialog or click **▾** beside **Open folder**, then drop a folder onto the start screen. The desktop app opens the original without copying media. A single match opens immediately. For several matches, select one and click **Open**. To set a custom save location, expand the save options before dropping the folder. You can still click Browse or paste an absolute path.

Use the same source and save location to resume history. Browser mode still copies dropped files into `imports/`. Keep older copies for their separate history. The editor uses the same 0.1 project schema. To reopen an old imported copy, browse to that copy inside `imports/` and pick the same save location.

- MP4, MOV, M4V and WebM playback depends on the browser. Prefer MP4 with H.264 and AAC. Without shot data the entire video is one shot.
- REA needs `VIDEO.md` or `package/VIDEO.md` v1 with its source. Shots come from `video/shots/01.md` or matching `work/ref.json`. The app reads `remake/intent.yaml`. Alternative base videos must match resolution, frame rate and frame count.
- Output search order is `output/flow`, `flow`, `out`, `output`. A matching `timeline.json` beside the video can supply an array of shots with `start` and `duration` in seconds.

## Edit and export

1. In `Settings` choose what to keep, change or remove for 15 elements. Describe each change. In `Cast` enter the old and new names and attach a reference.
2. Pick a shot or drag a time range. In `Scene` enter cast, props, action, dialogue and effects. For example, from 2 to 4 seconds use soap foam and have the character cup it in both hands.
3. Review `Frames`, set their status and copy the image and video prompts from `Prompt`. Compare the original and edit side by side, with a wipe or an overlay. Choose `Save version` to save instructions. The app does not upload files or call generation services.
4. In `Replace video/audio` replace picture or sound independently, set volume, then use `Export range as MP4` or `Render & check`. Only actual media affects the MP4. Attach PNG/JPG, MP4/MOV or WAV/MP3/M4A up to 150 MB each. Short clips hold their last frame or end in silence. Checks cover frames, size, rate, audio length and decoding.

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
| Save version | Ctrl+S | ⌘S |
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

[![rea-video-gui 0.4.8 · Editor comparing the original and replacement above the prop and action tracks at 2–4 seconds](../assets/editor-en.png)](../assets/editor-en.png)

Click **Multitrack** at the bottom and choose **Compare** above the video. The source appears on the left and the replacement on the right.

[REA Video](https://github.com/JuneYaooo/rea-video) identifies shots and measures timing. **rea-video-gui** records your changes against that timeline. You or your agent then pass the files to [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) to plan production, assemble clips and check the result. Saving in the editor leaves the analysis package untouched. It never starts a generation job.

### 1. Change one action at 20–29 seconds

1. **Reuse a breakdown.** If you have `Remake257/package/VIDEO.md`, browse to `Remake257` and select **REA Video**. For a new reference, run `rea-video decompose ref.mp4 -o episode/package --lang en` with REA Video installed. Review the cuts. Keep the matching source video beside `VIDEO.md`, along with `video/shots/` and `breakdown.json`.
2. In **Settings**, keep the drawing style, framing and editing rhythm. Use **Cast** for a film-wide swap such as replacing the lead with Maru the sheep. Attach a character reference. Keep changes that apply to just one scene on the timeline.
3. Set the same range on **P1 Props** and **M1 Action**. Enter “Replace the cracker with shampoo foam” and “The puppy passes the foam to Maru, who gently massages the cat’s scalp.” Check the pose and hand placement on **K1 Frames**, then **Save version**.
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

- **Already have clips?** Attach them in **Replace video/audio** and use **Render & check** for a local edit. For Capsule Cinema assembly, map source shot numbers to absolute paths in `$PKG/remake/mine.json`. A single replacement for shot 11 looks like `{"results":{"11":{"video":"/media/shot-11.mp4"}}}`.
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
