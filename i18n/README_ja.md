<div align="center"><h1><img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui</h1>

[English](../README.md) | [한국어](README_ko.md) | [简体中文](README_zh.md) | [Русский](README_ru.md) | **日本語** | [Español](README_es.md) | [Português](README_pt.md) | [Français](README_fr.md) | [Deutsch](README_de.md) | [Tiếng Việt](README_vi.md) | [বাংলা](README_bn.md) | [Türkçe](README_tr.md)

## 変えたいところだけ変えて、お気に入りのシーンはそのままに。

映像に直接描いて、変更する範囲と保護する範囲を指定。候補を並べて比較し、気に入った部分だけを合成できます。

**契約中の AI サブスクリプションを活用すると、従量課金の API に比べて費用を大幅に抑えられます。**<br>
デスクトップの AI アプリでカットの分析や修正依頼を繰り返しても、プランの利用枠内なら追加の API 料金はかかりません。動画生成には別途料金がかかる場合があります。

[**▶ 20 秒のアニメを見る（英語）**](assets/approve-en.mp4) · [サンプルを入手](assets/sample/Sail.zip) · [サブスクと API の料金比較](README_ja.md#subscription)

[**v0.4.10**](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.4.10) · [macOS (Apple Silicon)](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-macos-arm64.zip) · [Windows x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-windows-x64.zip) · [Linux x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-linux-x64.tar.gz)

[![rea-video-gui 0.4.8 · 原版と差し替え映像の比較画面。2〜4秒に小道具と動作の指示があります](assets/editor-ja.png)](assets/editor-ja.png)

**[REA Video](https://github.com/JuneYaooo/rea-video) と [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) のための専用 GUI**

契約中の AI アプリで動画をリメイク。 独立して開発されたエディターです。REA Video の解析結果をタイムラインで開き、変更箇所と保護範囲を描き分けて、デスクトップ AI エージェント経由で Capsule Cinema に制作を依頼できます。

[**AI 動画編集ツールの比較**](README_ja.md#compare) · [契約中の AI アプリを使う理由](README_ja.md#subscription) · [画面で見る操作手順](README_ja.md#walkthrough)

</div>

最も簡単な方法は、パソコンにソフトをインストールできる AI エージェントに次の一文を送ることです。

```text
https://github.com/foldablezombie/rea-video-gui をインストールして。 README にある 3 つのスキルも記載順にインストールして。
```

<div align="center">

**[サンプルを入手 · ZIP](assets/sample/Sail.zip)**　·　[完成動画 · MP4](assets/sample/Sail-edit.mp4)　·　[使い方](guides/ja.md)

</div>

## 1 カットだけ変える手順

1. **カットを探す** · [REA Video](https://github.com/JuneYaooo/rea-video) が分析したカットと動きを確認します。帆船の例では 2〜4 秒だけを選びます。
2. **範囲を示す** · 空を塗り、船を保護します。選択したレイヤーの依頼文をプロジェクトフォルダーにアクセスできるデスクトップ AI アプリに貼り付けます。エディターに API キーは不要です。
3. **結果を確認する** · [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) に動画生成前のキーフレームを依頼します。元動画、編集版、候補を並べて比較し、マスクを確認して空の領域だけを承認します。 **マスクを確認 → 選択範囲を承認**

> 通常の動画承認では選択区間の画面全体が置き換わります。部分変更にはマスクの確認画面で保護領域と基準フレームを確認し、選択領域だけを承認してください。

<a id="compare"></a>

## AI 動画編集ツールの比較

**直接連携** · REA Video の `VIDEO.md` パッケージを開き、インストール済みの Capsule Cinema で動画を生成せずに `remake/jobs.json` を事前確認できます。同じ AI エージェントに対応するだけでは直接連携と判定していません。

| 製品 | REA Video | Capsule Cinema | AI との接続 | 主な用途 | 画面への描き込み | 確認と反映 |
| --- | :---: | :---: | --- | --- | --- | --- |
| [**rea-video-gui**](../AGENTS.md) | [✓ `VIDEO.md`](../app/projects.py) | [✓ `jobs.json`](../app/planning.py) | Codex Desktop / Claude Code · デスクトップエージェントに依頼 | 元動画の分析、配役や動きの変更 | 対象、形状、編集マスク、保護マスク | キーフレームを確認し、保護部分を除いて領域を承認 |
| [Agentcut](https://github.com/deifos/Agentcut/blob/main/README.md) | 未確認 | 未確認 | Claude Code / Codex | Style Spy で編集を分析、再構成 | プレビューに鉛筆で描画 | 参照フレームと編集版を並べて比較 |
| [Scarlet](https://github.com/Forward-Future/scarlet/blob/main/README.md) | 未確認 | 未確認 | Claude Code / Codex / Gemini | 会話の編集、スタイル抽出（アルファ版） | フレームや区間に線、枠、指示マーク | 前後を比較し、採用、修正、却下 |
| [CNEX Cut](https://www.cnexcut.com/assistant) | 未確認 | 未確認 | Claude Desktop / Claude Code (MCP) | 台詞検索、クリップ配置、字幕 | — | タイムラインで即時確認、取り消し |
| [Kadr](https://kadr.uk/en/) | 未確認 | 未確認 | Claude Code / Codex | チャンネルごとの設定で台本や編集を自動化 | — | レンダリング前に手動で調整 |
| [MakeMyClip](https://github.com/MakeMyClip/editor/blob/main/README.md) | 未確認 | 未確認 | Claude / Codex (MCP) | 文字起こし編集、無音削除、字幕 | — | ブラウザーのタイムラインで修正、取り消し |
| [ButterCut](https://buttercut.io/) | 未確認 | 未確認 | Claude | 素材整理とラフカット | — | Premiere、Final Cut、Resolve で仕上げ |

製品名から公式資料を開けます。「未確認」と横線は参照先で機能を確認できなかったことを示します。確認日 2027-01-02.

<a id="subscription"></a>

## 契約中の AI アプリを使う理由

従量課金の API キーでしか AI を利用できないエディターでは、分析や修正を繰り返すと料金が増えます。**rea-video-gui では、依頼文を契約中のデスクトップ AI アプリに貼り付け、同じタイムラインで結果を比較できます**。契約の利用枠で済む作業に別途 API 料金はかかりません。

ローカルでの編集と比較にアカウントは不要です。AI アプリの利用上限は適用され、動画生成には別料金がかかる場合があります。

### 利用枠を使い切ると API 料金に換算していくら？ · プラン別の例 10–77×

月額料金 1 ドルあたりの API 利用額は、OpenCode Go で **10 ドル**、Claude Max 5x で **77 ドル**と推定されています。ChatGPT Plus は 15 倍、Google AI Pro は 21 倍です。

<p align="center">
  <img src="assets/ai-subscription-api-comparison.jpg" width="400" alt="利用枠を使い切ると API 料金に換算していくら？">
</p>

[Adam Holter](https://x.com/AdamHoltererer/status/2124931049327083971) · Priors (Nov 23) · [Flavio Copes](https://flaviocopes.com/best-value-ai-subscription/)

表全体では OpenCode Go Plus の 5 倍を含めて **5〜77 倍**です。一部は別モデルの単価で計算しています。契約枠を使い切った場合の推定値で、実際の編集費用はモデルと使用量に左右されます。

<a id="walkthrough"></a>

## こんな指示を試してみましょう

**[サンプルを入手 · ZIP](assets/sample/Sail.zip)** → `Daylight` → **Open water** · 2–4 s

映像下の **◎ 対象指定** で太陽を囲みます。対象を示す線なので、中を塗りつぶす必要はありません。

**置換前** · 太陽　→　**置換後** · 三日月

> 太陽を三日月に変え、夜空に星を加えてください。船の形と進行方向は保ってください。

[![対象指定 · 太陽 → 三日月 · 2–4 s](assets/sketch-ja.png)](assets/sketch-ja.png)

送るレイヤーだけにチェックを入れ、**エージェントに依頼** を選びます。1 件、2.00〜4.00 秒の範囲と指示を確認し、**修正を依頼** を押します。未保存の編集は版として保存されます。

[![依頼を確認 · 太陽 → 三日月 · 2–4 s](assets/review-ja.png)](assets/review-ja.png)

**エージェントに依頼** → **修正を依頼** → **コピー**

区間を選び、指示を書いて、チェックしたレイヤーを確認します。コピーした依頼文と `request.json` のパスを、プロジェクトフォルダーを読めるデスクトップ AI アプリに貼り付けて送信します。コピーだけでは送信されません。

## インストールと起動

### Google Flow での AI リメイクに必要な 3 つのスキル

- **[REA Video](https://github.com/JuneYaooo/rea-video)** · 元動画のカットや動きを分析して `VIDEO.md` を作成します。
- **[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)** · 分析結果と修正指示を制作レシピにまとめ、キーフレームとクリップを制作します。
- **[Google Flow Skill](https://github.com/foldablezombie/google-flow-skill)** · ブラウザで Google Flow の消費クレジットの見積もりを確認し、承認したクリップを生成してダウンロードします。別途 Google API キーは不要です。

元動画の分析から Google Flow でのクリップ生成まで行うには、上記の順に 3 つのスキルをインストールしてください。ローカルでの MP4 の表示、比較、既存クリップの結合はこれらのスキルがなくても可能です。

### AI エージェントでインストール

```text
https://github.com/foldablezombie/rea-video-gui をインストールして。
この OS 用の最新リリース、依存ツール、FFmpeg と FFprobe をインストールして。下の 3 つのスキルを記載順にインストールし、課金される生成は実行せずに動作を確認して。
https://github.com/JuneYaooo/rea-video
https://github.com/JuneYaooo/capsule-cinema
https://github.com/foldablezombie/google-flow-skill
```

インストール後はエージェントを完全に終了して再起動し、3 つのスキルすべてが認識されているか確認してください。

### 手動インストール

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases) からお使いの OS 用のファイルをダウンロードしてすべて展開し、実行ファイルと同梱フォルダーを一緒に保管してください。[FFmpeg](https://ffmpeg.org/download.html) をインストールし、ffmpeg と ffprobe の両方に PATH を通してください。

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui`

## まずは2番目のカットを夜にしてみましょう

1. サンプルの ZIP を展開し、**Daylight** フォルダーをアプリのウィンドウにドロップします。候補が複数あれば `Sail.mp4` を選び、`開く` を押します。
2. 左の **02 Open water** を選び、`シーン` の `小道具` と `動作` に下の例を入力します。
   - **P1** · 三日月と星
   - **M1** · 船の進路はそのままに、中央のカットだけ夜にしてください。

   [![シーン · Open water · 2–4 s · 小道具 / 動作](assets/scene-ja.png)](assets/scene-ja.png)

3. `映像・音声の差し替え` → `映像を置換` から同梱の `Night.mp4` を選び、`比較` で左右の帆船の位置が合っているか確認します。
4. `版を保存` で指示を保存します。MP4 を作成するには `映像・音声の差し替え` → `全体を書き出して検査` を選びます。

下の **マルチトラック** を押し、映像の上で **比較** を選びます。左が原版、右が差し替え版です。

![左が原版、右が編集版です。6秒間のうち、2〜4秒だけを夜のシーンに差し替えました。](assets/sail.gif)

*左が原版、右が編集版です。6秒間のうち、2〜4秒だけを夜のシーンに差し替えました。 サンプル ZIP 内の Night.mp4 を使えば、AI で動画を生成せずに試せます。*

**サンプルの検査結果**　960 × 540 · 24 fps · [検査記録](assets/sample/check.json)

全144フレームのうち48〜95番を置換しました。映像と音声はどちらも6秒で、デコード検査に合格しました。音声は無音です。

## どんな編集ができますか？

| 目的 | 操作 |
| --- | --- |
| 全編の主役を変更 | `配役` に変更前後の名前と参考画像を登録して交代を指示します。 |
| 一場面の動きを指定 | P1 に小道具、M1 に動作を入力し、K1 でキーフレームを確認します。 |
| 音声だけを差し替え | `映像・音声の差し替え` で音声を追加し、A1 で区間の音量を合わせます。 |

## AI エージェントに引き継ぐ

通常の MP4 だけでも始められます。[REA Video](https://github.com/JuneYaooo/rea-video) の解析結果がある場合は `VIDEO.md` と元動画が入ったパッケージを開きます。新しいクリップの制作には [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) も利用できます。

| 01 · 解析 | 02 · 演出指示 | 03 · 制作 | 04 · 編集と検査 |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

保存後、`保存履歴` → `依頼文をコピー` を選びます。コピーしたパスに次の依頼を添えてください。

> HANDOFF.md と同じ版の edit.json を読み、2番目のカットの変更点をまとめてください。原版を保ち、前後のつなぎと未確認のキーフレームを先に見せてください。アップロードや有料生成は承認を待ってください。

デスクトップ版では起動時とフォルダーを開くときに、OS の選択画面が開きます。Mac では動画とフォルダーを同じ画面で選べます。起動時にキャンセルするか **▾** を押すと、動画の選択、最近のプロジェクト、ドラッグ＆ドロップ、保存先の設定が使えます。

標準ではエージェントがスキルと手順を選びます。設定で工程ごとに担当を指定できます。部分修正や制作依頼では短い指示と、範囲・資料・承認条件を含む `request.json` のパスをコピーします。

PC アプリで依頼を実行します。`$rea-video` が全体を分析し、`$capsule-cinema` が結果を制作に利用します。分析画面では `complete.json` の到着後、レポートと不足資料を確認し、分析ファイルを ZIP で保存できます。

### スケッチの変更だけを渡す

**保存履歴 → 変更履歴 → バージョン → スケッチ → 依頼文をカスタマイズ**

**依頼文をカスタマイズ**で文を編集し、**コピー内容のプレビュー**で確認してから**変更依頼をコピー**を押します。標準の依頼文、追加の文、ファイルのパスがまとめてコピーされます。追加の文はこの端末でプロジェクトと工程ごとに記憶されます。

```text
{project} · {stage} · {units}
修正したスケッチの対象区間だけを変更してください。絵柄とキャラクターを保ち、修正したキーフレームを先に見せてください。Google Flow へのアップロードと動画生成は承認後に進めてください。
```

### スケッチなしで文章で依頼する

エージェントが開けるプロジェクトのパスを伝え、時間、動作、残す要素、先に確認したいものを指定します。

```text
Remake257 の 20〜29 秒で、お菓子をシャンプーの泡に変えてください。子犬が泡を立て、マルが猫の頭皮をマッサージします。絵柄、キャラクター、構図、ほかの区間を維持し、先にキーフレームを見せてください。アップロードと動画生成は承認後にお願いします。
```

**出力例**　[HANDOFF.md](assets/sample/ja/HANDOFF.md) · [edit.json](assets/sample/ja/edit.json) · [remake/intent.yaml](assets/sample/ja/remake/intent.yaml)

パスは例示用に短縮しています。制作にはご自身で保存したファイルを使ってください。

## 編集ツールとショートカット

### クイック操作 `⌘K / Ctrl+K`

**☰** から設定、配役、詳細制作、履歴を開きます。左でレイヤーを選び、映像の下のツールで印を付け、右のプロパティで指示を書きます。適用とキャンセルは **•••** にあります。

**版を保存** `⌘S / Ctrl+S` · ☑ **エージェントに依頼** → `request.json` · **依頼と結果**

**区間すべて** · 一括選択では現在の映像に合うレイヤーを選びます。別の映像の印は個別に選び、コピー前に確認してください。同じ依頼を開くと届いた候補を比較できます。

**⚙ 環境設定** · macOS `⌘,` · Windows / Linux `Ctrl+,` · 一般 · 表示言語 · ショートカット一覧 · スケッチ · タイムライン · エージェントへの指示

プロジェクトは一つのスケッチキャンバスで開きます。フィルムストリップをドラッグして範囲を選びます。**D** でペンを選択し、**Esc** で線を残したままツールを解除します。カードをクリックするとレイヤーに戻れます。適用や選択した修正のコピー後も編集を続けられます。キャンセルすると前回の適用後の変更だけを破棄します。

G トラックの生成単位を選び、REA 分析を確認します。制作でモデルとレシピを選び、Dry Run で指示を確認します。開始・終了フレームは個別に指定できます。

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[ローカル操作](../AGENTS.md)** · 操作を許可 → セッションIDをコピー<br>
この端末のエージェントが現在のプロジェクトのフレームや編集状態を読み取り、スケッチの編集と保存を行えます。 手動操作で自動処理が一時停止します。プロジェクトを切り替えるか、15分間リクエストがないと接続が終了します。

**依頼と結果**で複数フレームのレイヤーをまとめるか、文章だけで依頼します。計画から必要な項目を読み込み、結果を比較して承認・却下できます。履歴から以前の状態に戻せます。 [rea.plan/1 · JSON](assets/sample/review-plan.json)

## よくある質問

### 指示を書いても MP4 が変わらないのはなぜですか？

テキストとキーフレームは制作指示です。アプリは動画の生成や外部への送信を行いません。映像を変えるにはクリップを差し替えてください。

### ドロップするとコピーされますか？

デスクトップ版 0.4.10 は元の場所から開きます。ブラウザーでは `imports/` にコピーされます。元の場所から開くには `参照…` を使います。

### 前の作業を再開するには？

同じ元動画と保存先を開きます。0.1 のコピーは `imports/` 内から選びます。JSON は添付ファイルを参照するだけなので、実ファイルも保管してください。

### カットが一つしかないのはなぜですか？

カット情報がない動画は全体で1カットです。手動で範囲を選ぶか、例のように動画と同じ場所に `timeline.json` を置きます。

### 不具合の原因を調べるには？

起動ファイルに `--self-test` を付けて基本動作を確認します。報告には OS、バージョン、再現手順とエラー内容を添え、個人のパスとローカルサーバーの URL は削除してください。

---

**[ショートカット・保存先・ビルド](guides/ja.md)** · [外部コンポーネント](../THIRD_PARTY.md)

`版を保存`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang ja` · `--project` · `--self-test` · `--no-browser`
