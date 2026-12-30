# <img src="i18n/assets/mark.svg" width="34" height="34" alt=""> rea-video-gui 0.2

**English** · [简体中文](i18n/README_zh.md) · [Русский](i18n/README_ru.md) · [日本語](i18n/README_ja.md) · [한국어](i18n/README_ko.md) · [Español](i18n/README_es.md) · [Português](i18n/README_pt.md) · [Français](i18n/README_fr.md) · [Deutsch](i18n/README_de.md) · [Tiếng Việt](i18n/README_vi.md) · [বাংলা](i18n/README_bn.md) · [Türkçe](i18n/README_tr.md)

## Change one shot and keep the rest of the cut intact.

Open a video or a REA Video breakdown and mark a range on the timeline. Write shot directions for an AI agent or assemble footage and audio you already have. Local editing needs no account or API key.

**[Download sample · ZIP](i18n/assets/sample/Sail.zip)**　·　[Watch the result · MP4](i18n/assets/sample/Sail-edit.mp4)　·　[User guide](i18n/guides/en.md)

![Original on the left, edit on the right. In this six-second clip, only the shot from 2 to 4 seconds changes to night.](i18n/assets/sail.gif)

*Original on the left, edit on the right. In this six-second clip, only the shot from 2 to 4 seconds changes to night.*

## Install and launch

Download the archive for your system from [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2). Extract it completely and keep the launcher with its folders. Install [FFmpeg](https://ffmpeg.org/download.html) with FFprobe and make both commands available on your PATH.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui`

## Quick start · Turn the second shot into a night scene

1. Extract the sample ZIP. Drop the **Daylight** folder onto the desktop window. If several matches appear, select `Sail.mp4` and click `Open`.
2. Select **02 Open water** on the left. In `Scene`, fill in `Props` and `Action` as shown below.
   - **P1** · Crescent moon and stars
   - **M1** · Keep the boat on course. Change only the middle shot to night.
3. Choose `Media` → `Replace video` and select `Night.mp4` from the ZIP. Use `Compare` to check that the boat stays in position across both views.
4. Click `Save handoff` to save the directions. To make an MP4, choose `Media` → `Render & check`.

![Editor comparing the original and replacement above the prop and action tracks at 2–4 seconds](i18n/assets/editor-en.png)

**Sample check**　960 × 540 · 24 fps · [Check report](i18n/assets/sample/check.json)

The edit replaces frames 48–95 of 144. Both streams run for six seconds and decoding passed. The sample is silent.

## What can you change?

| Goal | How to edit |
| --- | --- |
| Recast the lead throughout | Add both names and a reference image in `Cast` to request the swap. |
| Direct one action | Describe props on P1 and motion on M1. Review keyframes on K1. |
| Replace audio only | Attach sound in `Media` and adjust the range volume on A1. |

## Hand off to an AI agent

An ordinary MP4 works on its own. For a [REA Video](https://github.com/JuneYaooo/rea-video) breakdown, open the package containing `VIDEO.md` and the source. Optionally use [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) to produce new clips.

| 01 · Breakdown | 02 · Direction | 03 · Production | 04 · Assembly and checks |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

After saving, choose `History` → `Copy agent request`. Send the copied path with a request like this.

> Read HANDOFF.md and the matching edit.json. Summarize the changes to shot two. Preserve the original and show both joins and any unreviewed keyframes first. Wait for my approval before uploading files or starting paid generation.

**Sample exports**　[HANDOFF.md](i18n/assets/sample/en/HANDOFF.md) · [edit.json](i18n/assets/sample/en/edit.json) · [remake/intent.yaml](i18n/assets/sample/en/remake/intent.yaml)

Paths have been simplified. Use your own saved files for production.

## Frequently asked questions

### Why does the MP4 look the same after I add directions?

Text and keyframes are production notes. The app never generates footage or uploads files. Attach a replacement clip to change the picture.

### Does dropping a folder make a copy?

The 0.2 desktop app opens the original. Browser drops copy files to `imports/`. In a browser, use `Browse…` to open the original.

### How do I resume an edit?

Reopen the same source and save location. For an old 0.1 copy, open that folder in `imports/`. Keep attachments with the project because JSON only references them.

### Why is there only one shot?

A video without shot data opens as a single shot. Select a range manually or put `timeline.json` beside the video as in the sample.

### How can I troubleshoot a problem?

Run the launcher with `--self-test`. When reporting a problem, include your OS, app version, steps and error message. Remove private paths and the local server URL.

---

**[Shortcuts, storage and builds](i18n/guides/en.md)** · [Third-party components](THIRD_PARTY.md)

`Save handoff`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang en` · `--project` · `--self-test` · `--no-browser`
