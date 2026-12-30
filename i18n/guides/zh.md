# rea-video-gui 0.2 · 使用指南

[← README](../README_zh.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · **简体中文** · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

在本机编辑普通视频和 REA Video 分析结果，按镜头保存给智能体的制作指令。发行包内含 Python、Pillow、PyYAML。无需账号、API 密钥，也无需安装 REA Video 或 Capsule Cinema。

从 [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2) 下载适合你系统的压缩包，完整解压并将启动程序和附带的文件夹放在一起。请安装 [FFmpeg](https://ffmpeg.org/download.html)，确保在 PATH 中可以找到 ffmpeg 和 ffprobe。

## 启动编辑器

完整解压并保留文件结构。启动后会打开独立的 Tauri 2 编辑窗口。

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

关闭前请保存，按 **⏻** 退出。在 Mac 上可点击 Dock 图标恢复窗口。

每次启动优先采用浏览器偏好列表中排名最高的受支持语言。pt-BR 对应葡萄牙语，zh-TW 显示简体中文。检测失败时使用英语。请先保存再切换语言或选择自动。手动选择仅用于当前标签页和新指令，保留输入内容及已有分析。

## 打开项目

将文件夹拖到首页或打开文件夹窗口，直接从原路径打开，无需复制。只有一个项目时自动打开，有多个时选中一个并点击 **打开**。

使用相同的源文件和保存位置可继续编辑历史。浏览器模式仍将拖入的文件复制到 `imports/`。旧副本有独立的历史，请妥善保留。

- 支持 MP4、MOV、M4V 和 WebM，播放取决于浏览器。建议使用 H.264 与 AAC 的 MP4。没有镜头信息时整段视作一个镜头。
- REA 需要版本 1 的 `VIDEO.md` 或 `package/VIDEO.md` 及对应原片。读取 `video/shots/01.md`、匹配的 `work/ref.json` 及 `remake/intent.yaml`。其他基准视频的分辨率、帧率和帧数必须一致。
- 依次查找 `output/flow`、`flow`、`out`、`output`。视频旁的 `timeline.json` 可提供与时长匹配的镜头数组，字段 `start` 和 `duration` 以秒计。

## 编辑与导出

1. 在`全局设置`中为 15 项元素选择保留、更改或删除，并说明改动。在`角色`填入替换前后的名称和参考图。
2. 选择镜头或拖出区间。在`场景`填写角色、道具、动作、台词和音效。例如第 2 至 4 秒将道具设为泡沫，动作设为双手捧起泡沫。
3. 审核`关键帧`并设置状态，从`提示词`复制图像和视频提示词。用并排、滑动或叠加对比原片与剪辑。点击`保存交接文件`。应用不会上传文件或调用生成服务。
4. 在`媒体`分别替换画面或声音，调整音量后选择`导出选段 MP4`或`合成并检查`。只有实际媒体编辑会进入 MP4。附件支持 PNG/JPG、MP4/MOV、WAV/MP3/M4A，每个不超过 150 MB。短片以末帧或静音补齐。检查帧数、尺寸、帧率、音频长度和解码。

### 时间线 · 快捷键

时间以分、秒、帧显示，不含结束帧。R 只读。拖动片段移动，拖动边缘修剪。同轨片段不能重叠。锁定防止编辑，禁用后该轨不参与指令和渲染。

**R** REA 原片 · **V1** 编辑视频 · **C1** 角色 · **P1** 道具 · **M1** 动作 · **K1** 关键帧 · **T1** 对白 · **S1** 音效 · **A1** 音频

| 编辑 | Windows / Linux | macOS |
| --- | --- | --- |
| 播放或停止 | Space | Space |
| 上一帧或下一帧 | ← → | ← → |
| 倒放、停止、播放 | J K L | J K L |
| 首帧或末帧 | I O | I O |
| 播放选段 | / | / |
| 分割 | Ctrl+B | ⌘B |
| 复制 | Ctrl+D | ⌘D |
| 撤销 | Ctrl+Z | ⌘Z |
| 重做 | Ctrl+Shift+Z | ⇧⌘Z |
| 保存交接文件 | Ctrl+S | ⌘S |
| 删除选块 | Delete / Backspace | Delete / Backspace |
| 吸附边界 | S | S |
| 放大或缩小 | + / − | + / − |
| 适应窗口 | 0 | 0 |
| 快捷键 | Shift+/ | Shift+/ |

按 Esc 退出文本框。重复 J 或 L 最高可达 4 倍速。按住 Alt 或 Option 拖动可临时关闭吸附。

## 保存历史

以相同原片和保存路径打开最新记录。默认位于 `projects/<id>`，自选位置使用 `rea-video-gui/<id>`，旧记录不会移动。请保留原片和附件，JSON 只记录引用。

| OS | 保存位置 |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

将最新 `HANDOFF.md` 交给智能体。每个 `exports/<version>/` 含指令、`edit.json` 和包含 swaps、adapt 的 `remake/intent.yaml`。`adapt.at` 标记起点，结束时间和帧区间见 edit.json。新动作替换起点在此区间内的旧动作。附件在 `assets/`，MP4 及检查 JSON 在 `renders/`。

在`保存历史`打开旧版本或导入 JSON。保存时新增版本。如果另一窗口已保存，刷新前先下载 JSON。

`下载 JSON` → `downloads/` · 0.2

## 从 REA Video 拆解到 Capsule Cinema 合成

![第 11 镜的左右对比、REA 分析和多轨时间线](../assets/editor.png)

*v0.1* · 在左侧选镜头，在右侧查看 REA 分析。中央可对比原片和替换片段，下方轨道决定修改范围。

1. 用 [REA Video](https://github.com/JuneYaooo/rea-video) 运行 `rea-video decompose ref.mp4 -o episode/package --lang zh`。已有拆解包就直接打开 `episode`，选择 REA Video。保留 `VIDEO.md`、匹配的原片、`video/shots/` 和 `breakdown.json`。
2. 保留画风、构图和剪辑节奏。全片的角色替换写入 `swaps`。只在 20–29 秒的 P1 把饼干换成洗发泡沫，在 M1 写“小狗递上泡沫，小羊轻揉猫咪的头皮”。在 K1 核对关键帧。
3. 点击 **保存交接文件**，再选 **保存历史 → 复制智能体请求**。把 `HANDOFF.md` 和拆解包路径交给智能体，要求先展示关键帧方案和预计调用次数。`adapt.at` 只表示起点，结束边界以同一版本的 `edit.json` 为准。

手动操作时，把整个拆解包复制到新的工作目录。进入 [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) 安装目录，激活 Python 3.12 环境，确保能运行 `rea-video`。以下命令适用于 macOS 和 Linux。将 `PKG` 改为副本中包含 `VIDEO.md` 的目录。

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

看过 `brief/remake_brief.md` 和 `brief/recipe_options.md` 后，如需通用流程，将导出的 `remake/intent.yaml` 合并到 `$PKG/remake/intent.yaml`，核对参考图路径。编辑器不会自动写回原包。

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`--dry-run` 只列任务。一个生成单元可能跨多镜，核对范围和费用，获准后再用实际单元编号（如 `--only G2`）替换它，先试一个单元。已有片段可在 `remake/mine.json` 按原镜号指定绝对路径。

```sh
python scripts/remake_reference.py assemble "$PKG"
```

在 `remake/status.md` 检查原片占位，在 `remake/compare.mp4` 检查动作衔接，再核对 `remake/remake.mp4` 的原片音轨。

## 源码、命令行及构建

在源码根目录使用 Python 3.12、FFmpeg 和 FFprobe。启动参数包括 `--version`、`--self-test`（样片和 HTTP）、`--lang`（本次语言）、`--project "/absolute/path"`（唯一匹配）及 `--no-browser`（显示地址）。Mac 可运行 `rea-video-gui.app/Contents/MacOS/rea-video-gui`。用 `REA_GUI_DATA` 指定数据目录，翻译在 `app/locales.json`。

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang zh
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

安装稳定版 Rust 和 [Tauri 构建依赖](https://v2.tauri.app/start/prerequisites/)，在目标系统上编译。

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
