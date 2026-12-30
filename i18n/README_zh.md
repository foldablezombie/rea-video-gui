# <img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui 0.2

[English](../README.md) · **简体中文** · [Русский](README_ru.md) · [日本語](README_ja.md) · [한국어](README_ko.md) · [Español](README_es.md) · [Português](README_pt.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Tiếng Việt](README_vi.md) · [বাংলা](README_bn.md) · [Türkçe](README_tr.md)

## 只改选中的镜头，保留前后的节奏。

打开普通视频或 REA Video 分析结果，在时间线上选中片段。你可以为 AI 智能体写下分镜指令，也可以直接用手头的视频和音频剪辑。离线编辑无需账号或 API 密钥。

**[下载示例 · ZIP](assets/sample/Sail.zip)**　·　[查看成片 · MP4](assets/sample/Sail-edit.mp4)　·　[使用指南](guides/zh.md)

![左边是原片，右边是剪辑版。六秒的航行画面中，只有第 2 到第 4 秒换成了夜景。](assets/sail.gif)

*左边是原片，右边是剪辑版。六秒的航行画面中，只有第 2 到第 4 秒换成了夜景。*

## 安装与启动

从 [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2) 下载适合你系统的压缩包，完整解压并将启动程序和附带的文件夹放在一起。请安装 [FFmpeg](https://ffmpeg.org/download.html)，确保在 PATH 中可以找到 ffmpeg 和 ffprobe。

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui`

## 快速上手 · 把第二个镜头换成夜景

1. 解压示例 ZIP，将 **Daylight** 文件夹拖入桌面应用窗口。如果出现多个选项，选择 `Sail.mp4` 并点击`打开`。
2. 在左侧选中 **02 Open water**，在`场景`的`道具`和`动作`栏填入下方示例。
   - **P1** · 弯月和星星
   - **M1** · 保持帆船的航向，只把中间的镜头换成夜景。
3. 选择`媒体` → `替换视频`，载入压缩包里的 `Night.mp4`。用`对比`检查两侧帆船的位置是否一致。
4. 点击`保存交接文件`保存制作指令。要输出 MP4，请选择`媒体` → `合成并检查`。

![编辑器并排显示原片与替换片段，下方的道具和动作轨覆盖第 2 至第 4 秒](assets/editor-zh.png)

**示例检验结果**　960 × 540 · 24 fps · [检查报告](assets/sample/check.json)

共 144 帧，替换了第 48 至 95 帧。视频和音轨均为 6 秒，解码检查通过。示例为静音视频。

## 可以做哪些修改？

| 目标 | 操作 |
| --- | --- |
| 更换全片主角 | 在`角色`中填写原角色和新角色的名字，附上参考图作为替换指令。 |
| 调整局部动作 | 在 P1 写道具，在 M1 写动作，在 K1 审核关键帧。 |
| 只换声音 | 在`媒体`中加入音频，在 A1 调整所选片段的音量。 |

## 交给 AI 智能体

普通 MP4 就能使用。如果有 [REA Video](https://github.com/JuneYaooo/rea-video) 分析结果，请打开包含 `VIDEO.md` 和原片的项目包。需要制作新片段时，可以另行使用 [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)。

| 01 · 分析 | 02 · 分镜指令 | 03 · 制作 | 04 · 合成与检查 |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

保存后选择`保存历史` → `复制智能体请求`。把复制的路径和下面的请求一起发给智能体。

> 请阅读 HANDOFF.md 和同一版本的 edit.json，总结第二个镜头的改动。保留原片，先让我检查前后衔接和未审核的关键帧。上传文件或付费生成前请等我批准。

**输出示例**　[HANDOFF.md](assets/sample/zh/HANDOFF.md) · [edit.json](assets/sample/zh/edit.json) · [remake/intent.yaml](assets/sample/zh/remake/intent.yaml)

示例路径已简化。实际制作时请使用自己保存的文件。

## 常见问题

### 为什么写了文字，MP4 却没有变化？

文字和关键帧会保存为制作指令。应用不会自动生成视频或上传文件。要改变画面，请载入替换视频。

### 拖入文件夹会产生副本吗？

0.2 桌面版直接打开原件。浏览器模式会将拖入的文件复制到 `imports/`。需要打开原件时请用`浏览…`。

### 如何继续之前的编辑？

重新打开同一份原片和保存位置。要继续编辑 0.1 的副本，请打开 `imports/` 下对应的文件夹。JSON 只记录附件引用，请保留附件。

### 为什么只有一个镜头？

缺少分镜数据时，整段视频会作为一个镜头打开。可以手动选择范围，或像示例一样将 `timeline.json` 放在视频旁边。

### 遇到问题怎么排查？

启动时加上 `--self-test` 检查基本功能。反馈问题时请提供系统、应用版本、复现步骤和报错信息，并删除个人路径和本地服务器地址。

---

**[快捷键、存储与构建](guides/zh.md)** · [第三方组件](../THIRD_PARTY.md)

`保存交接文件`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang zh` · `--project` · `--self-test` · `--no-browser`
