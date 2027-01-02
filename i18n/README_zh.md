<div align="center"><h1><img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui</h1>

[English](../README.md) | [한국어](README_ko.md) | **简体中文** | [Русский](README_ru.md) | [日本語](README_ja.md) | [Español](README_es.md) | [Português](README_pt.md) | [Français](README_fr.md) | [Deutsch](README_de.md) | [Tiếng Việt](README_vi.md) | [বাংলা](README_bn.md) | [Türkçe](README_tr.md)

## 只改想改的地方，留下喜欢的画面。

直接在视频画面上标出要修改和保护的区域。并排比较结果，只合成你满意的部分。

**用好已有的 AI 订阅，可以大幅节省按量计费的 API 费用。**<br>
在已订阅的桌面 AI 应用里反复分析镜头、提出修改，只要在套餐额度内，就无需另付 API 费用。生成视频可能另行收费。

[**▶ 观看 20 秒动画（英语）**](assets/approve-en.mp4) · [下载示例](assets/sample/Sail.zip) · [对比订阅与 API 费用](README_zh.md#subscription)

[**v0.4.10**](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.4.10) · [macOS (Apple Silicon)](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-macos-arm64.zip) · [Windows x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-windows-x64.zip) · [Linux x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-linux-x64.tar.gz)

[![rea-video-gui 0.4.8 · 编辑器并排显示原片与替换片段，下方的道具和动作轨覆盖第 2 至第 4 秒](assets/editor-zh.png)](assets/editor-zh.png)

**适用于 [REA Video](https://github.com/JuneYaooo/rea-video) 和 [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) 的专用图形界面**

用已订阅的 AI 应用翻拍视频。 rea-video-gui 是独立开发的编辑器。在时间线上打开 REA Video 的镜头分析，标出要修改和保护的区域，再通过桌面 AI 智能体将制作要求交给 Capsule Cinema。

[**AI 视频编辑工具对比**](README_zh.md#compare) · [为什么使用现有的 AI 订阅？](README_zh.md#subscription) · [看图操作](README_zh.md#walkthrough)

</div>

最简单的安装方式是把下面这句话发给能在本机安装软件的 AI 智能体。

```text
请帮我安装 https://github.com/foldablezombie/rea-video-gui，并按 README 中的顺序安装三个技能。
```

<div align="center">

**[下载示例 · ZIP](assets/sample/Sail.zip)**　·　[查看成片 · MP4](assets/sample/Sail-edit.mp4)　·　[使用指南](guides/zh.md)

</div>

## 只改一个镜头

1. **找到镜头** · 查看 [REA Video](https://github.com/JuneYaooo/rea-video) 分析的镜头和动作。以帆船视频为例，只选第 2 到第 4 秒。
2. **标记范围** · 涂出天空，保护帆船。将勾选图层的请求复制到能读取项目文件夹的桌面 AI 应用。编辑器无需 API 密钥。
3. **审核结果** · 请 [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) 先提供关键帧，再生成视频。并排查看原片、当前版本和候选片段，检查蒙版后只批准天空区域。 **检查蒙版 → 批准选区**

> 常规视频批准会替换所选时段的整个画面。局部修改时，请先在蒙版审核中检查保护区和锚点帧，再批准所选区域。

<a id="compare"></a>

## AI 视频编辑工具对比

**直接集成** · 编辑器能打开 REA Video 的 `VIDEO.md` 分析包，并调用已安装的 Capsule Cinema 预检 `remake/jobs.json`，无需生成视频。仅支持相同的 AI 智能体不足以确认直接集成。

| 产品 | REA Video | Capsule Cinema | AI 连接方式 | 主要用途 | 画面标注 | 审核与应用 |
| --- | :---: | :---: | --- | --- | --- | --- |
| [**rea-video-gui**](../AGENTS.md) | [✓ `VIDEO.md`](../app/projects.py) | [✓ `jobs.json`](../app/planning.py) | Codex Desktop / Claude Code · 向桌面智能体发送请求 | 分析原片，替换角色或动作 | 区分指向、形状、修改和保护蒙版 | 审核关键帧，排除保护区后批准所选区域 |
| [Agentcut](https://github.com/deifos/Agentcut/blob/main/README.md) | 未确认 | 未确认 | Claude Code / Codex | 用 Style Spy 分析并重建剪辑 | 在预览中用铅笔标注 | 并排对比参考帧和编辑结果 |
| [Scarlet](https://github.com/Forward-Future/scarlet/blob/main/README.md) | 未确认 | 未确认 | Claude Code / Codex / Gemini | 对白剪辑、风格提取（Alpha） | 在帧或区间内画线、框选、指示 | 对比前后，保留、修改或拒绝 |
| [CNEX Cut](https://www.cnexcut.com/assistant) | 未确认 | 未确认 | Claude Desktop / Claude Code (MCP) | 检索对白、排列片段、加字幕 | — | 实时查看时间线并撤销 |
| [Kadr](https://kadr.uk/en/) | 未确认 | 未确认 | Claude Code / Codex | 用频道预设自动编写脚本和剪辑 | — | 渲染前手动修改项目 |
| [MakeMyClip](https://github.com/MakeMyClip/editor/blob/main/README.md) | 未确认 | 未确认 | Claude / Codex (MCP) | 按转录稿剪辑、去除静音、加字幕 | — | 在浏览器时间线上修改或撤销 |
| [ButterCut](https://buttercut.io/) | 未确认 | 未确认 | Claude | 整理素材并粗剪 | — | 在 Premiere、Final Cut 或 Resolve 中完成 |

点击产品名可查看官方文档。“未确认”和横线表示所引文档未说明此功能。核对日期 2027-01-02.

<a id="subscription"></a>

## 为什么使用现有的 AI 订阅？

如果编辑器只能通过按量收费的 API 密钥接入 AI，反复分析和修改就会累积费用。**在 rea-video-gui 中，你可以把请求粘贴到已订阅的桌面 AI 应用，再回到同一时间线比较结果。** 任务在剩余额度内时，无需另付 API 费用。

本地编辑和对比无需账号。AI 应用仍有用量限制，生成视频可能另收费。

### 用满订阅额度时，费用相差多少？ · 部分套餐示例 10–77×

每 1 美元订阅费对应的 API 用量，OpenCode Go 估计为 **10 美元**，Claude Max 5x 为 **77 美元**。ChatGPT Plus 为 15 倍，Google AI Pro 为 21 倍。

<p align="center">
  <img src="assets/ai-subscription-api-comparison.jpg" width="400" alt="用满订阅额度时，费用相差多少？">
</p>

[Adam Holter](https://x.com/AdamHoltererer/status/2124931049327083971) · Priors (Nov 23) · [Flavio Copes](https://flaviocopes.com/best-value-ai-subscription/)

全表范围为 **5–77 倍**，最低为 OpenCode Go Plus 的 5 倍。部分数值借用了其他模型的价格。这些是用满套餐额度时的估算，实际剪辑成本取决于模型和用量。

<a id="walkthrough"></a>

## 试试这条指令

**[下载示例 · ZIP](assets/sample/Sail.zip)** → `Daylight` → **Open water** · 2–4 s

点击视频下方的 **◎ 指示**，圈出太阳。圆圈只指示目标，无需涂满。

**替换前** · 太阳　→　**替换为** · 新月

> 把太阳换成一弯新月，在夜空中加上星星。保持帆船的形状和航向。

[![指示 · 太阳 → 新月 · 2–4 s](assets/sketch-zh.png)](assets/sketch-zh.png)

只勾选要发送的图层，点击 **智能体请求**。确认只有一项修改，时间为 2.00–4.00 秒，检查指令后点击 **准备修改**。未保存的修改会保存为一个版本。

[![检查请求 · 太阳 → 新月 · 2–4 s](assets/review-zh.png)](assets/review-zh.png)

**智能体请求** → **准备修改** → **复制**

选定区间并写下指令，确认勾选的图层。将复制的指令和 `request.json` 路径粘贴到能读取项目文件夹的桌面 AI 应用中，再发送。仅复制不会上传文件。

## 安装与启动

### 使用 Google Flow 进行 AI 翻拍所需的三个技能

- **[REA Video](https://github.com/JuneYaooo/rea-video)** · 分析原片的镜头和动作，生成 `VIDEO.md`。
- **[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)** · 把分析和修改要求整理成制作配方，制作关键帧和片段。
- **[Google Flow Skill](https://github.com/foldablezombie/google-flow-skill)** · 在浏览器中查看 Google Flow 预计消耗的积分，确认后生成并下载片段。无需单独的 Google API 密钥。

从分析原片到使用 Google Flow 生成新片段，请按上述顺序安装这三个技能。只在本地打开 MP4、对比画面或拼接已有片段时无需安装。

### 通过 AI 智能体安装

```text
请帮我安装 https://github.com/foldablezombie/rea-video-gui
请安装适合我系统的最新发行版、FFmpeg 和 FFprobe，并按顺序安装下列三个技能及其依赖。检查安装结果，不要执行付费生成。
https://github.com/JuneYaooo/rea-video
https://github.com/JuneYaooo/capsule-cinema
https://github.com/foldablezombie/google-flow-skill
```

安装后彻底退出并重启智能体，确认它能识别全部三个技能。

### 手动安装

从 [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases) 下载适合你系统的压缩包，完整解压并将启动程序和附带的文件夹放在一起。请安装 [FFmpeg](https://ffmpeg.org/download.html)，确保在 PATH 中可以找到 ffmpeg 和 ffprobe。

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui`

## 快速上手 · 把第二个镜头换成夜景

1. 解压示例 ZIP，将 **Daylight** 文件夹拖入桌面应用窗口。如果出现多个选项，选择 `Sail.mp4` 并点击`打开`。
2. 在左侧选中 **02 Open water**，在`场景`的`道具`和`动作`栏填入下方示例。
   - **P1** · 弯月和星星
   - **M1** · 保持帆船的航向，只把中间的镜头换成夜景。

   [![场景 · Open water · 2–4 s · 道具 / 动作](assets/scene-zh.png)](assets/scene-zh.png)

3. 选择`替换音视频` → `替换视频`，载入压缩包里的 `Night.mp4`。用`对比`检查两侧帆船的位置是否一致。
4. 点击`保存版本`保存制作指令。要输出 MP4，请选择`替换音视频` → `合成并检查`。

点击底部的 **多轨**，在视频上方选择 **对比**。左边是原片，右边是替换片段。

![左边是原片，右边是剪辑版。六秒的航行画面中，只有第 2 到第 4 秒换成了夜景。](assets/sail.gif)

*左边是原片，右边是剪辑版。六秒的航行画面中，只有第 2 到第 4 秒换成了夜景。 示例 ZIP 内含 Night.mp4，无需调用 AI 即可试剪。*

**示例检验结果**　960 × 540 · 24 fps · [检查报告](assets/sample/check.json)

共 144 帧，替换了第 48 至 95 帧。视频和音轨均为 6 秒，解码检查通过。示例为静音视频。

## 可以做哪些修改？

| 目标 | 操作 |
| --- | --- |
| 更换全片主角 | 在`角色`中填写原角色和新角色的名字，附上参考图作为替换指令。 |
| 调整局部动作 | 在 P1 写道具，在 M1 写动作，在 K1 审核关键帧。 |
| 只换声音 | 在`替换音视频`中加入音频，在 A1 调整所选片段的音量。 |

## 交给 AI 智能体

普通 MP4 就能使用。如果有 [REA Video](https://github.com/JuneYaooo/rea-video) 分析结果，请打开包含 `VIDEO.md` 和原片的项目包。需要制作新片段时，可以另行使用 [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)。

| 01 · 分析 | 02 · 分镜指令 | 03 · 制作 | 04 · 合成与检查 |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

保存后选择`保存历史` → `复制智能体请求`。把复制的路径和下面的请求一起发给智能体。

> 请阅读 HANDOFF.md 和同一版本的 edit.json，总结第二个镜头的改动。保留原片，先让我检查前后衔接和未审核的关键帧。上传文件或付费生成前请等我批准。

桌面版在启动或打开文件夹时使用系统选择窗口。Mac 可在同一窗口中选择视频或文件夹。启动时取消选择或点击 **▾**，即可选择视频、打开最近的项目、拖放文件夹或设置保存位置。

默认由智能体自行选择技能和方法，也可在偏好设置中为各阶段指定技能。局部修改和制作请求只复制简短指令及一个 `request.json` 路径。文件中包含范围、参考资料和审批要求。

在桌面客户端运行复制的请求。`$rea-video` 负责完整分析与复核，`$capsule-cinema` 复用分析结果进行制作。收到 `complete.json` 后，在分析面板中检查报告、缺失文件并导出分析 ZIP。

### 仅提交草图变更

**保存历史 → 变更记录 → 版本 → 草图 → 自定义请求**

编辑**自定义请求**，查看**复制预览**后点击**复制变更请求**。默认请求、自定义文本和文件路径会一起复制。应用会在本机按项目和阶段记住文本。

```text
{project} · {stage} · {units}
只修改草图有变动的区间。保持画风和角色不变，先展示修改后的关键帧。经我确认后再上传到 Google Flow 并生成视频。
```

### 不用草图，直接用文字说明

提供代理可以访问的项目路径，并说明时间范围、动作、保留内容和希望先看到的结果。

```text
请把 Remake257 第 20 至 29 秒的饼干换成洗发水泡沫。小狗搓出泡沫，玛露羊给小猫按摩头皮。保留画风、角色、构图和其他片段。先给我看关键帧，经我确认后再上传并生成视频。
```

**输出示例**　[HANDOFF.md](assets/sample/zh/HANDOFF.md) · [edit.json](assets/sample/zh/edit.json) · [remake/intent.yaml](assets/sample/zh/remake/intent.yaml)

示例路径已简化。实际制作时请使用自己保存的文件。

## 编辑工具与快捷键

### 快捷操作 `⌘K / Ctrl+K`

从 **☰** 打开设置、角色表、高级制作和历史记录。在左侧选择图层，用视频下方的工具标记，在右侧属性中填写指令。通过 **•••** 应用或取消编辑。

**保存版本** `⌘S / Ctrl+S` · ☑ **智能体请求** → `request.json` · **请求与结果**

**全选区间** · 批量选择只添加与当前视频匹配的图层。其他视频的标记需单独勾选，并在复制前确认。重新打开同一请求即可比较返回的候选结果。

**⚙ 偏好设置** · macOS `⌘,` · Windows / Linux `Ctrl+,` · 常规 · 显示语言 · 快捷键 · 草图 · 时间线 · 智能体指令

项目直接在同一张草图画布上打开。拖动胶片条选择区间。**D** 选择画笔，**Esc** 退出当前工具并保留笔迹。点击卡片可继续编辑对应图层。应用或复制所选修改后仍可继续绘制。取消只丢弃上次应用后的改动。

在 G 轨选择生成单元，查看 REA 分析。在制作中选择模型与配方，再用 Dry Run 检查修改。可分别设置首帧和尾帧。

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[本地控制](../AGENTS.md)** · 启用控制 → 复制会话 ID<br>
这台电脑上的智能体可以读取当前项目的画面和编辑状态、修改草图并保存更改。 手动操作会暂停自动化。切换项目或连续 15 分钟没有请求会结束会话。

在**请求与结果**中组合多个帧的图层或只写文字。选择性导入计划，对比原片、当前版本和候选结果，批准或驳回后可从记录中恢复。 [rea.plan/1 · JSON](assets/sample/review-plan.json)

## 常见问题

### 为什么写了文字，MP4 却没有变化？

文字和关键帧会保存为制作指令。应用不会自动生成视频或上传文件。要改变画面，请载入替换视频。

### 拖入文件夹会产生副本吗？

0.4.10 桌面版直接打开原件。浏览器模式会将拖入的文件复制到 `imports/`。需要打开原件时请用`浏览…`。

### 如何继续之前的编辑？

重新打开同一份原片和保存位置。要继续编辑 0.1 的副本，请打开 `imports/` 下对应的文件夹。JSON 只记录附件引用，请保留附件。

### 为什么只有一个镜头？

缺少分镜数据时，整段视频会作为一个镜头打开。可以手动选择范围，或像示例一样将 `timeline.json` 放在视频旁边。

### 遇到问题怎么排查？

启动时加上 `--self-test` 检查基本功能。反馈问题时请提供系统、应用版本、复现步骤和报错信息，并删除个人路径和本地服务器地址。

---

**[快捷键、存储与构建](guides/zh.md)** · [第三方组件](../THIRD_PARTY.md)

`保存版本`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang zh` · `--project` · `--self-test` · `--no-browser`
