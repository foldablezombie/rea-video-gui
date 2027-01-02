<div align="center"><h1><img src="i18n/assets/mark.svg" width="34" height="34" alt=""> rea-video-gui</h1>

**English** | [한국어](i18n/README_ko.md) | [简体中文](i18n/README_zh.md) | [Русский](i18n/README_ru.md) | [日本語](i18n/README_ja.md) | [Español](i18n/README_es.md) | [Português](i18n/README_pt.md) | [Français](i18n/README_fr.md) | [Deutsch](i18n/README_de.md) | [Tiếng Việt](i18n/README_vi.md) | [বাংলা](i18n/README_bn.md) | [Türkçe](i18n/README_tr.md)

## Change what you want. Keep what you love.

Draw on a video frame to mark what to change and what to protect. Compare takes and apply only the part you approve.

**You can save substantially on API fees with the AI subscription you already have.**<br>
Run shot analyses and request revisions in your desktop AI app. Requests covered by your plan use your remaining allowance with no separate API fees. Video generation may cost extra.

[**▶ Watch the 20-second animation**](i18n/assets/approve-en.mp4) · [Try the sample](i18n/assets/sample/Sail.zip) · [Compare subscription and API costs](README.md#subscription)

[**v0.4.10**](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.4.10) · [macOS (Apple Silicon)](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-macos-arm64.zip) · [Windows x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-windows-x64.zip) · [Linux x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-linux-x64.tar.gz)

[![rea-video-gui 0.4.8 · Editor comparing the original and replacement above the prop and action tracks at 2–4 seconds](i18n/assets/editor-en.png)](i18n/assets/editor-en.png)

**A dedicated GUI for [REA Video](https://github.com/JuneYaooo/rea-video) and [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)**

Use your existing AI subscription to remake a shot while keeping the original pacing. Mark what to change and protect on the REA Video timeline. Send the instructions to Capsule Cinema through your desktop agent, compare takes, and composite only the area you approve.<br><sub>rea-video-gui is developed independently of both projects.</sub>

[**Compare AI video editors**](README.md#compare) · [Why use your existing AI subscription?](README.md#subscription) · [Visual walkthrough](README.md#walkthrough)

</div>

The easiest way to install is to send this line to an AI agent that can install software on your computer.

```text
Install https://github.com/foldablezombie/rea-video-gui and all three skills in the order listed in its README.
```

<div align="center">

**[Download sample · ZIP](i18n/assets/sample/Sail.zip)**　·　[Watch the result · MP4](i18n/assets/sample/Sail-edit.mp4)　·　[User guide](i18n/guides/en.md)　·　[Roadmap (한국어)](ROADMAP.md)

</div>

## How to change one shot

1. **Find the cut.** Review the shots and motion that [REA Video](https://github.com/JuneYaooo/rea-video) identified. In the sailing example, select just the two seconds from 0:02 to 0:04.
2. **Mark the change.** Paint the sky and protect the boat. Copy the request for the checked layers into a desktop AI app that can read your project folder. The editor needs no API key.
3. **Review the result.** Request a keyframe through [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) before generating video. When the clip arrives, compare the source, current edit and candidate side by side. Choose **Review masks → Approve masked area** to composite just the sky.

> Standard video approval replaces the full frame throughout the selected range. For a partial change, check the protected area and anchor frames in **Review masks** before approving the selected region.

<a id="compare"></a>

## Compare AI video editors

**Direct integration** · The editor opens REA Video’s `VIDEO.md` package and can run an installed copy of Capsule Cinema to check `remake/jobs.json` without generating clips. Using the same AI assistant alone does not establish integration.

| Product | REA Video | Capsule Cinema | AI connection | Main workflow | Drawing on a frame | Review and apply |
| --- | :---: | :---: | --- | --- | --- | --- |
| [**rea-video-gui**](AGENTS.md) | [✓ `VIDEO.md`](app/projects.py) | [✓ `jobs.json`](app/planning.py) | Codex Desktop / Claude Code · Copy request | Analyze source shots, change cast or actions | Separate pointers, shapes, edit and protection masks | Review a keyframe, then approve a region excluding protected areas |
| [Agentcut](https://github.com/deifos/Agentcut/blob/main/README.md) | Unverified | Unverified | Claude Code / Codex | Analyze and rebuild edits with Style Spy | Pencil on the preview | Compare reference frames with the edit side by side |
| [Scarlet](https://github.com/Forward-Future/scarlet/blob/main/README.md) | Unverified | Unverified | Claude Code / Codex / Gemini | Dialogue editing and style extraction (alpha) | Draw, box or point on a frame or range | Compare before and after, then keep, revise or reject |
| [CNEX Cut](https://www.cnexcut.com/assistant) | Unverified | Unverified | Claude Desktop / Claude Code (MCP) | Find dialogue, arrange clips and add captions | — | See changes live on the timeline and undo them |
| [Kadr](https://kadr.uk/en/) | Unverified | Unverified | Claude Code / Codex | Automate scripts and edits with channel presets | — | Edit the project manually before rendering |
| [MakeMyClip](https://github.com/MakeMyClip/editor/blob/main/README.md) | Unverified | Unverified | Claude / Codex (MCP) | Edit by transcript, cut silence and add captions | — | Adjust or undo edits on a browser timeline |
| [ButterCut](https://buttercut.io/) | Unverified | Unverified | Claude | Log footage and assemble rough cuts | — | Finish in Premiere, Final Cut or Resolve |

Product names link to official documentation. “Unverified” and “—” mean that the linked source did not confirm the feature. Checked 2027-01-02.

<a id="subscription"></a>

## Why use your existing AI subscription?

When an editor only connects to AI through a metered API key, each new analysis or revision can add to your bill. **With rea-video-gui, paste the request into the desktop AI app you already use and compare the result on the same timeline.** Work covered by your remaining allowance incurs no separate API charge.

Local editing and comparison work without an account. Your AI app’s limits still apply, and video generation may cost extra.

### 10–77× in estimated API value at full usage on selected plans

For each dollar of subscription fees, the chart estimates **$10** of API usage on OpenCode Go (V4.1 Flash) and **$77** on Claude Max 5x. It puts ChatGPT Plus at 15× and Google AI Pro at 21×.

<p align="center">
  <img src="i18n/assets/ai-subscription-api-comparison.jpg" width="400" alt="Estimated API value per subscription dollar at full usage">
</p>

[Adam Holter](https://x.com/AdamHoltererer/status/2124931049327083971) · Priors (Nov 23) · [Flavio Copes](https://flaviocopes.com/best-value-ai-subscription/)

OpenCode Go Plus comes in at 5× for the same V4.1 Flash model as the 10× plan. Some estimates use another model’s rates. Actual editing and generation costs depend on usage and provider.

<a id="walkthrough"></a>

## Try a shot edit

**[Download sample · ZIP](i18n/assets/sample/Sail.zip)** → `Daylight` → **Open water** · 2–4 s

Click **◎ Point** under the video and circle the sun. Leave the circle unfilled. Enter the subject, replacement and instruction on the right.

**Replace what** · Sun　→　**Replace with** · Crescent moon

> Replace the sun with a crescent moon and add stars. Keep the boat on course.

[![Point · Sun → Crescent moon · 2–4 s](i18n/assets/sketch-en.png)](i18n/assets/sketch-en.png)

Check only the layer you want to send and choose **Agent request**. Verify **1 edit · 2.00–4.00 s** and the instruction, then choose **Prepare edits**. Pending edits are saved as a version.

[![Review request · Sun → Crescent moon · 2–4 s](i18n/assets/review-en.png)](i18n/assets/review-en.png)

**Agent request** → **Prepare edits** → **Copy**

Paste the prompt, including the path to `request.json`, into a desktop AI assistant that can read your project folder. Review it and press send. Copying alone sends nothing.

## Install and launch

### Three required skills for AI remakes with Google Flow

- **[REA Video](https://github.com/JuneYaooo/rea-video)** · Analyze shots and motion in the source video and write `VIDEO.md`.
- **[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)** · Turn the analysis and edit notes into a production recipe and prepare keyframes and clips.
- **[Google Flow Skill](https://github.com/foldablezombie/google-flow-skill)** · Check the credit estimate in your browser, then generate and download approved clips in Google Flow without a separate Google API key.

Install all three skills in the order listed to analyze footage and generate new clips with Google Flow. You can open MP4 files, compare edits and assemble existing clips locally without them.

### Install with an AI agent

```text
Install https://github.com/foldablezombie/rea-video-gui for my OS using the latest release.
Install the three skills below in order, along with their dependencies, FFmpeg and FFprobe.
Verify the setup without running paid generation.
https://github.com/JuneYaooo/rea-video
https://github.com/JuneYaooo/capsule-cinema
https://github.com/foldablezombie/google-flow-skill
```

Quit and restart your agent after installation and check that it recognizes all three skills.

### Manual installation

Download the archive for your system from [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Extract it completely and keep the launcher with its folders. Install [FFmpeg](https://ffmpeg.org/download.html) with FFprobe and make both commands available on your PATH.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui`

## Quick start · Turn the second shot into a night scene

1. Extract the sample ZIP. Drop the **Daylight** folder onto the desktop window. If several matches appear, select `Sail.mp4` and click `Open`.
2. Select **02 Open water** on the left. In `Scene`, fill in `Props` and `Action` as shown below.
   - **P1** · Crescent moon and stars
   - **M1** · Keep the boat on course. Change only the middle shot to night.

   [![Scene · Open water · 2–4 s · Props / Action](i18n/assets/scene-en.png)](i18n/assets/scene-en.png)

3. Choose `Replace video/audio` → `Replace video` and select `Night.mp4` from the ZIP. Use `Compare` to check that the boat stays in position across both views.
4. Click `Save version` to save the directions. To make an MP4, choose `Replace video/audio` → `Render & check`.

Click **Multitrack** at the bottom and choose **Compare** above the video. The source appears on the left and the replacement on the right.

![Original on the left, edit on the right. In this six-second clip, only the shot from 2 to 4 seconds changes to night.](i18n/assets/sail.gif)

*Original on the left, edit on the right. In this six-second clip, only the shot from 2 to 4 seconds changes to night. Try it locally with the included Night.mp4 clip, no AI generation required.*

**Sample check**　960 × 540 · 24 fps · [Check report](i18n/assets/sample/check.json)

The edit replaces frames 48–95 of 144. Both streams run for six seconds and decoding passed. The sample is silent.

## What can you change?

| Goal | How to edit |
| --- | --- |
| Recast the lead throughout | Add both names and a reference image in `Cast` to request the swap. |
| Direct one action | Describe props on P1 and motion on M1. Review keyframes on K1. |
| Replace audio only | Attach sound in `Replace video/audio` and adjust the range volume on A1. |

## Remake with a desktop assistant

### Editing a sketch

**Click a card to edit it. Use checkboxes to choose what to copy.** Opening a card keeps the other checkmarks. The arrows beside its name undo and redo changes to that item. Only the instruction is shared with the agent. The title stays in the editor.

1. Drag a range on the filmstrip. Point to the target, paint a mask or draw a motion arrow. Write the instruction on the right.
2. Use ◫ on a card to compare the original and current frame. Use ◩ to check the mask. Switching a sketch to a different video keeps its coordinates. Check all marks before copying.
3. Choose **Agent request** to check the range and instructions without saving. **Prepare edits** saves pending changes if needed and builds the request. Check the images. Expand the copy preview to edit the prompt, then copy and paste it into the desktop client. You can inspect other tabs and menus without applying the sketch or losing your notes and strokes. Choose **••• → Apply** to update the working copy without exporting a version. Open **▾ Copy options** beside **Agent request** to review all items or copy directly.

- Press **V** and click a stroke. Drag it to move it, or press **Delete** or **Backspace** while the dashed outline is visible to remove that stroke. The trash icon removes the whole edit on its row. Choose Undo or press **⌘Z / Ctrl+Z** to restore it.
- Press **B** for the pen or **E** for the eraser. Set the edit type on the right and press **Enter** to edit instructions in place. **↗** opens a floating editor. **◐** dims other edits.
- Use **Advanced tools** below the canvas to open the right panel. Pinned tools use two rows of icons. Open **Tool settings** for tracking and onion skinning. Use **Layer settings** on the right for groups, direction and frame assignment. The top **•••** menu contains **Delete entire sketch**.

### Specify what a sketch means

For a replacement, addition or removal, open the instruction editor. Under **Sketch meaning**, choose **Edit painted area only** for a mask, **Point to target** to identify a subject, or **Guide for new shape** for an outline. Earlier sketches retain their painted masks. Pointer and shape guides never become mask pixels.

Check the copy preview for analysis coverage and missing directions. Within the selected range, an explicit change overrides conflicting general keep rules. Protection masks and approval gates still apply. New requests link matching shot notes, frame images, camera and action details, and timed dialogue when available.

### From a sketch to a reviewed keyframe

1. Mark the object with **Replace**. Enter “cracker” in **Replace what** and “shampoo foam” in **Replace with**. Add any constraints in the instruction field.
2. Select the layers and click a preview to inspect the marks over the original frame. Missing details do not block copying. If the target or result is still unclear, the assistant asks one focused question and waits.
3. Copy the selection prompt and send it to a desktop assistant with access to the local project. **Preferences → Agent instructions** lets you specify a preferred tool and Google AI plan. Uploads, generation and credit use still require separate approval.
4. The app watches for one full-resolution still at `output/keyframe.png` beside the request. Compare the returned frame before approving or requesting another attempt. Video production is a separate step.

Tracking starts on copy for the latest saved selection of up to 128 layers. Opening a preview or copying an older revision does not start a job. Copy your sketch again to upgrade an earlier request.

### Compare versions and revise a shot

Choose **Advanced → Recipes → Compare versions**. Place the source or previous edit on the left and the version to review on the right. Play both together, inspect differences in mid-shot frames, or pick **Sketch this shot**. **Transfer a copy** opens an existing drawing on the new base for alignment review while keeping the original.

- In **Analysis & translation**, select shots, copy the request to a desktop assistant and refresh after the assistant writes the result. Cached shots are skipped by default.
- In **Approved rules**, review observations separately from instructions. Approve only the fields needed for a series, episode or shot. Series references can be reused on this computer.
- Select **?** for the six-step guide. The editor does not call external analysis or translation APIs.

### Compare and apply selected regions

Save a request, choose **Copy result template**, and send it to a desktop assistant. Open the returned [results.json folder](AGENTS.md#results) in **Review → Results folder**. Check the rows and import candidates without applying them. The original single-file workflow remains available.

Compare three synchronized views, export a silent before/after MP4, or audition audio independently. In **Review masks**, mark the edit, save anchor frames, and optionally interpolate within a shot. Inspect the result before approving. Anchors guide position and shape. Occlusions and cuts need manual correction. The checker flags RGB changes above 18 levels, mask area jumps over 35%, and center shifts over 7% of a frame dimension. Compression can trigger warnings. Original protection masks always win. A missing mask blocks composition until corrected.

Use the timeline filter to step through pending, rejected or flagged requests. To retry one element, select the unit, item and new sketches and enter a review note. Restore the previous version from approval history. Copying layers to a different shot creates a draft for manual placement.

## Hand off to an AI agent

An ordinary MP4 works on its own. For a [REA Video](https://github.com/JuneYaooo/rea-video) breakdown, open the package containing `VIDEO.md` and the source. For the full remake workflow, use [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) to produce new clips.

| 01 · Breakdown | 02 · Direction | 03 · Production | 04 · Assembly and checks |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

After saving, choose `History` → `Copy agent request`. Send the copied path with a request like this.

> Read HANDOFF.md and the matching edit.json. Summarize the changes to shot two. Preserve the original and show both joins and any unreviewed keyframes first. Wait for my approval before uploading files or starting paid generation.

<details>
<summary>From source video to final cut</summary>

1. Choose **Start with video**, **Open project** or **Try sample**. Desktop drops reference the original. Browser drops create a local copy. **Desktop setup** checks the local Codex skills directory and FFmpeg.
2. Prepare a source analysis. Copy the request, paste it into a desktop chat with access to both local paths and send it yourself. Return to this project or reopen it from **Recent projects**. Select **Review analysis** and then **Load analysis**. You can also link another analysis folder.
3. In **Setup**, specify the goal, preservation rules and cast. Request a plan or go to production. Select a range and check the sketch marks to include, or describe a change in words.
4. Prepare a keyframe request and repeat the clipboard handoff. Compare the result and approve the still before requesting the clip. **Jobs** lists earlier results and retries. A video approval replaces whole frames in the requested interval and preserves audio.
5. **Export** renders and checks the current local edit. The app never sends a chat or calls a generation API. Check separate upload permissions and subscription costs in your desktop client.

The app watches each request folder under `workflow/jobs/`. It detects files, not remote progress. See [Desktop return formats](AGENTS.md). Results are validated before use. Media candidates are limited to 150 MB. MKV sources stay in place and use a local MP4 preview.

</details>

<details>
<summary>Opening a project and checking the analysis</summary>

**Desktop file picker** · On startup and via **Open folder**, use the system dialog. On macOS you can pick a project folder or a video together in one dialog. Windows and Linux default to folder selection. Choose **▾ → Start with video** for a video file. A specified project or successful automatic resume opens directly.

Cancel at startup or use **▾** beside **Open folder** to reach recent projects, samples, drag and drop, manual paths and save location. Cancel while editing to return to the current project. The browser edition retains the built-in chooser.

The agent chooses skills and methods by default. In **Preferences → Agent instructions**, you can assign skills per stage or add shared instructions. A selection or desktop job copies a short prompt and one local `request.json` path. This file describes references, scope, delivery and approval gates. Paste the prompt into a desktop assistant with access to that path. Copying starts no work.

Open **Review analysis → Check files** to see review coverage and missing files. New jobs wait for `complete.json` after `VIDEO.md`. Review partial results before loading them or retry with a new job ID. Conditional files are shown separately.

Use **Analysis → Explore analysis** to search reports, shots and media. HTML previews show text and tables. **Save analysis ZIP → Copy ZIP path** preserves original reports and supported files under `analysis-exports/`, excluding the source movie and executables. Each new job retains its own `workflow/jobs/<id>/package/`. Manually linked packages stay in place. Back them up before moving or deleting them.

</details>

### Send only the sketch changes

**History → Changes → version → Sketch → Custom request**

Edit **Custom request**, check **Clipboard preview**, then choose **Copy change request**. The app copies the standard request, your text and the file path together. It remembers the text locally for each project and stage.

```text
{project} · {stage} · {units}
Apply only the revised sketch ranges. Keep the style and characters intact. Show the revised keyframes first and wait for my approval before uploading to Google Flow or generating video.
```

### Give directions in plain language without a sketch

Give the agent an accessible project path. Specify the time range, action, what to keep and what to show first.

```text
In Remake257, replace the crackers with shampoo foam from 20 to 29 seconds. Have the puppy work up a lather and Maru massage the cat’s scalp. Keep the style, cast, framing and other footage intact. Show the keyframes first and wait for my approval before uploading or generating video.
```

**Sample exports**　[HANDOFF.md](i18n/assets/sample/en/HANDOFF.md) · [edit.json](i18n/assets/sample/en/edit.json) · [remake/intent.yaml](i18n/assets/sample/en/remake/intent.yaml)

Paths have been simplified. Use your own saved files for production.

## Editor controls and shortcuts

### Quick actions `⌘K / Ctrl+K`

Open **☰** for settings, cast, advanced production and history. Choose a layer on the left, mark the video with the tools below it and write instructions in Properties on the right. Use **Text request** for changes that need no drawing. Use **Done** to apply and leave the sketch. **••• → Discard changes** reverts edits since the last apply. [Design notes in Korean](DESIGN.md)

**Save version** `⌘S / Ctrl+S` · ☑ **Agent request** → `request.json` · **Requests & results**

**Select range** · Bulk selection adds layers matching the current video. Check other sources individually and confirm them before copying. Reopen the same request to compare its returned candidate.

New marks and edited layers are checked automatically. Layers you uncheck stay excluded. **Select this sketch** covers the open sketch. **Select range** covers matching sketches in the range. When starting a separate sketch, check any earlier layers you want to send again.

**⚙ Preferences** · macOS `⌘,` · Windows / Linux `Ctrl+,` · General · Display language · Keyboard shortcuts · Sketch · Timeline · Agent instructions

The project opens on one sketch canvas. Drag a range on the filmstrip. **D** selects the pen and **Esc** releases the tool without losing strokes. Click a card to resume a layer. Apply or copy selected edits and keep drawing on that layer. **Discard changes** reverts only changes since the last Apply. Expand Multitrack for the full timeline.

Select a generation unit on the G track to inspect the REA analysis. Choose a model and a recipe in Production, then review the edits in Dry Run. Set first and last images separately in Frames.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Local control](AGENTS.md)** · Enable control → Copy session ID<br>
An agent on this computer can read frames and edit status in this project, edit sketches and save changes. Manual input pauses automation. Switching projects or 15 minutes without requests ends the session.

Open **Requests & results** to group layers from several frames or write a text-only request. Import selected plan items, compare a candidate with the source and current edit, then approve, reject or restore a decision. [rea.plan/1 · JSON](i18n/assets/sample/review-plan.json)

## Frequently asked questions

### Why does the MP4 look the same after I add directions?

Text and keyframes are production notes. The app never generates footage or uploads files. Attach a replacement clip to change the picture.

### Does dropping a folder make a copy?

The 0.4.10 desktop app opens the original. Browser drops copy files to `imports/`. In a browser, use `Browse…` to open the original.

### How do I resume an edit?

Reopen the same source and save location. For an old 0.1 copy, open that folder in `imports/`. Keep attachments with the project because JSON only references them.

### Why is there only one shot?

A video without shot data opens as a single shot. Select a range manually or put `timeline.json` beside the video as in the sample.

### How can I troubleshoot a problem?

Run the launcher with `--self-test`. When reporting a problem, include your OS, app version, steps and error message. Remove private paths and the local server URL.

---

**[Shortcuts, storage and builds](i18n/guides/en.md)** · [Third-party components](THIRD_PARTY.md)

`Save version`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang en` · `--project` · `--self-test` · `--no-browser`
