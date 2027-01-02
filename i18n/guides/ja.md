# rea-video-gui 0.4.10 · 使い方

[← README](../README_ja.md)

[English](en.md) · [한국어](ko.md) · **日本語** · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

## 画面で見る操作手順

**[サンプルを入手 · ZIP](../assets/sample/Sail.zip)**

### 1 · Open water · 2–4 s

サンプルの ZIP を展開し、**Daylight** フォルダーをアプリのウィンドウにドロップします。候補が複数あれば `Sail.mp4` を選び、`開く` を押します。

左で **Open water** を選び、**シーン** で開始 2 秒、終了 4 秒を確認し、小道具と動きを入力します。

[![シーン · Open water · 2–4 s · 小道具 / 動作](../assets/scene-ja.png)](../assets/scene-ja.png)

### 2 · 対象指定

映像下の **◎ 対象指定** で太陽を囲みます。対象を示す線なので、中を塗りつぶす必要はありません。

**置換前** · 太陽　→　**置換後** · 三日月

> 太陽を三日月に変え、夜空に星を加えてください。船の形と進行方向は保ってください。

[![対象指定 · 太陽 → 三日月 · 2–4 s](../assets/sketch-ja.png)](../assets/sketch-ja.png)

### 3 · 依頼を確認

送るレイヤーだけにチェックを入れ、**エージェントに依頼** を選びます。1 件、2.00〜4.00 秒の範囲と指示を確認し、**修正を依頼** を押します。未保存の編集は版として保存されます。

[![依頼を確認 · 太陽 → 三日月 · 2–4 s](../assets/review-ja.png)](../assets/review-ja.png)

**エージェントに依頼** → **修正を依頼** → **コピー**

区間を選び、指示を書いて、チェックしたレイヤーを確認します。コピーした依頼文と `request.json` のパスを、プロジェクトフォルダーを読めるデスクトップ AI アプリに貼り付けて送信します。コピーだけでは送信されません。

### 0.4.10 · クイック操作 `⌘K / Ctrl+K`

**☰** から設定、配役、詳細制作、履歴を開きます。左でレイヤーを選び、映像の下のツールで印を付け、右のプロパティで指示を書きます。適用とキャンセルは **•••** にあります。

**版を保存** `⌘S / Ctrl+S` · ☑ **エージェントに依頼** → `request.json` · **依頼と結果**

**区間すべて** · 一括選択では現在の映像に合うレイヤーを選びます。別の映像の印は個別に選び、コピー前に確認してください。同じ依頼を開くと届いた候補を比較できます。

デスクトップ版では起動時とフォルダーを開くときに、OS の選択画面が開きます。Mac では動画とフォルダーを同じ画面で選べます。起動時にキャンセルするか **▾** を押すと、動画の選択、最近のプロジェクト、ドラッグ＆ドロップ、保存先の設定が使えます。

通常の動画や REA Video の解析結果をローカルで編集し、カットごとの制作指示をエージェント用に保存します。Python、Pillow、PyYAML を同梱しています。アカウント、API キー、REA Video や Capsule Cinema のインストールは不要です。

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases) からお使いの OS 用のファイルをダウンロードしてすべて展開し、実行ファイルと同梱フォルダーを一緒に保管してください。[FFmpeg](https://ffmpeg.org/download.html) をインストールし、ffmpeg と ffprobe の両方に PATH を通してください。

G トラックの生成単位を選び、REA 分析を確認します。制作でモデルとレシピを選び、Dry Run で指示を確認します。開始・終了フレームは個別に指定できます。

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[ローカル操作](../../AGENTS.md)** · 操作を許可 → セッションIDをコピー  
この端末のエージェントが現在のプロジェクトのフレームや編集状態を読み取り、スケッチの編集と保存を行えます。 手動操作で自動処理が一時停止します。プロジェクトを切り替えるか、15分間リクエストがないと接続が終了します。

**⚙ 環境設定** · macOS `⌘,` · Windows / Linux `Ctrl+,`

一般 · 表示言語 · ショートカット一覧 · スケッチ · タイムライン · エージェントへの指示

標準ではエージェントがスキルと手順を選びます。設定で工程ごとに担当を指定できます。部分修正や制作依頼では短い指示と、範囲・資料・承認条件を含む `request.json` のパスをコピーします。

## 依頼・確認 · 0.4.10

PC アプリで依頼を実行します。`$rea-video` が全体を分析し、`$capsule-cinema` が結果を制作に利用します。分析画面では `complete.json` の到着後、レポートと不足資料を確認し、分析ファイルを ZIP で保存できます。

**依頼と結果**で複数フレームのレイヤーをまとめるか、文章だけで依頼します。計画から必要な項目を読み込み、結果を比較して承認・却下できます。履歴から以前の状態に戻せます。

**計画を読み込む** → [review-plan.json](../assets/sample/review-plan.json) · **結果を比較** → **承認履歴**

動画の承認でこの範囲の画面全体が置き換わります。音声は維持されます。

## 0.4.10 · D / X / Enter

**修正を追加** · **修正の設定** · **修正の適用範囲** · **作業範囲** · **空のトラックを隠す**

プロジェクトは一つのスケッチキャンバスで開きます。フィルムストリップをドラッグして範囲を選びます。**D** でペンを選択し、**Esc** で線を残したままツールを解除します。カードをクリックするとレイヤーに戻れます。適用や選択した修正のコピー後も編集を続けられます。キャンセルすると前回の適用後の変更だけを破棄します。

**Option/Alt + ホイール** または **[ / ]** で太さを調整します。番号をドラッグして移動し、余白をクリックして入力欄を閉じます。最終プレビューを開くと未保存の変更が保存されます。

**B** ペン · **E** 消しゴム · **P** 多角形選択 · **M** モーションブラシ · **T** テキスト

**V** 選択 · **X** 置換 · **Shift+B** 追加 · **Shift+E** 削除 · **Shift+P** 保護 · **Shift+M** 動作 · **Shift+T** メモ

**詳細ツール** → **L** 投げ縄 · **P** 多角形選択 · **Space** 手のひら · **▦** 絵コンテ

変更項目 → すべて選択 → 選択項目をコピー → コピー内容のプレビュー → コピー

`sketches/<id>/directions.json` · `CHANGES.md` · `changes.json` · `changes/<stage>.json`

### スケッチの変更だけを渡す

**保存履歴 → 変更履歴 → バージョン → スケッチ → 依頼文をカスタマイズ**

**依頼文をカスタマイズ**で文を編集し、**コピー内容のプレビュー**で確認してから**変更依頼をコピー**を押します。標準の依頼文、追加の文、ファイルのパスがまとめてコピーされます。追加の文はこの端末でプロジェクトと工程ごとに記憶されます。

```text
{project} · {stage} · {units}
修正したスケッチの対象区間だけを変更してください。絵柄とキャラクターを保ち、修正したキーフレームを先に見せてください。Google Flow へのアップロードと動画生成は承認後に進めてください。
```

コピー時にプロジェクトと工程ごとに記憶します。空欄なら標準の依頼だけをコピーします。

`{project}` → Remake257 · `{stage}` → スケッチ · `{units}` → G7, G8, G9, G10 · `{version}` → 20261230-105000-123456

**演出**で追加・変更した文は `changes/sketch.json` の `note` に入ります。変更のない文は省略されることがあります。必須条件はチャットにも書いてください。パスを渡すため、エージェントにはファイルと基準バージョンへのアクセスが必要です。

### スケッチなしで文章で依頼する

エージェントが開けるプロジェクトのパスを伝え、時間、動作、残す要素、先に確認したいものを指定します。

```text
Remake257 の 20〜29 秒で、お菓子をシャンプーの泡に変えてください。子犬が泡を立て、マルが猫の頭皮をマッサージします。絵柄、キャラクター、構図、ほかの区間を維持し、先にキーフレームを見せてください。アップロードと動画生成は承認後にお願いします。
```

## 起動

アーカイブをすべて展開し、ファイルをまとめたまま起動します。Tauri 2 の専用ウィンドウで編集できます。

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.4.10-linux-x64.tar.gz
cd rea-video-gui-0.4.10-linux-x64
./rea-video-gui
```

閉じる前に保存し、**⏻** で終了します。Mac では Dock のアイコンでウィンドウに戻れます。

手動で選んだ言語は次回も維持されます。自動はブラウザの優先言語に従い、非対応なら英語を使います。切り替え前に保存してください。

## プロジェクトを開く

開始画面かフォルダー選択画面にフォルダーをドロップすると、コピーせずに元の場所から開きます。候補が複数ある場合は一つ選択して **開く** を押します。

同じ元動画と保存先で履歴を再開できます。ブラウザ版ではドロップしたファイルを `imports/` にコピーします。以前のコピーとその履歴は別に保管してください。

- MP4、MOV、M4V、WebM の再生はブラウザに依存します。H.264 と AAC の MP4 を推奨します。カット情報がなければ動画全体を1カットとして開きます。
- REA はバージョン1の `VIDEO.md` または `package/VIDEO.md` と元動画が必要です。`video/shots/01.md` または対応する `work/ref.json` と、`remake/intent.yaml` を読み込みます。別の基準動画は解像度・フレームレート・総フレーム数を合わせてください。
- `output/flow`、`flow`、`out`、`output` の順に探します。動画と同じ場所の `timeline.json` で、秒単位の `start` と `duration` を含み全体の長さが一致する配列を使えます。

## 編集と出力

1. 「`全体設定`」で15項目の維持・変更・除外を決め、変更内容を書きます。「`配役`」で変更前後の名前と参照画像を登録します。
2. カットを選ぶか範囲をドラッグし、「`シーン`」で配役、小道具、動作、台詞、効果音を入力します。例えば2〜4秒に石けんの泡を両手ですくう動作を指定します。
3. 「`キーフレーム`」で画像を確認して状態を設定し、「`AI 指示`」で画像と動画のプロンプトをコピーします。左右、ワイプ、重ね合わせで比較し、「`版を保存`」を押します。外部送信や生成サービスの呼び出しは行いません。
4. 「`映像・音声の差し替え`」で映像と音声を個別に置換し、音量を調整して「`区間をMP4に書き出す`」か「`全体を書き出して検査`」を選びます。MP4 に反映されるのは実素材の編集です。PNG/JPG、MP4/MOV、WAV/MP3/M4A を各150 MBまで添付できます。不足分は最終フレームか無音で補い、枚数、解像度、速度、音声の長さ、デコードを検査します。

### タイムライン · ショートカット一覧

時間は分・秒・フレームで、終了フレームを含みません。R は読み取り専用です。ブロックをドラッグして移動し、端を引いてトリミングします。同一トラックでの重複はできません。ロックで編集を防ぎ、無効にすると指示書と出力から除外します。

**R** REA 原版 · **V1** 編集映像 · **C1** 配役 · **P1** 小道具 · **M1** 動作 · **K1** キーフレーム · **T1** 台詞 · **S1** 効果音 · **A1** 音声

| 編集 | Windows / Linux | macOS |
| --- | --- | --- |
| 再生・停止 | Space | Space |
| 前後のフレーム | ← → | ← → |
| 逆再生・停止・再生 | J K L | J K L |
| 範囲の先頭・末尾 | I O | I O |
| 選択範囲を再生 | / | / |
| 分割 | Ctrl+B | ⌘B |
| 複製 | Ctrl+D | ⌘D |
| 取り消す | Ctrl+Z | ⌘Z |
| やり直す | Ctrl+Shift+Z | ⇧⌘Z |
| 版を保存 | Ctrl+S | ⌘S |
| 選択を削除 | Delete / Backspace | Delete / Backspace |
| 境界にスナップ | S | S |
| 拡大・縮小 | + / − | + / − |
| 全体表示 | 0 | 0 |
| ショートカット一覧 | Shift+/ | Shift+/ |

Esc で文字入力を終了します。J または L を繰り返すと最大4倍速、Alt または Option を押しながらドラッグするとスナップを一時解除できます。

## 保存履歴

同じ元動画と保存先で最新の保存内容を開きます。既定は `projects/<id>`、指定先では `rea-video-gui/<id>` です。履歴は移動しません。JSON は参照のみなので素材も保管してください。

| OS | 保存先 |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

最新の `HANDOFF.md` をエージェントに渡します。`exports/<version>/` には指示書、`edit.json`、swaps と adapt を含む `remake/intent.yaml` があります。`adapt.at` は開始時刻です。終了とフレーム範囲は edit.json に従い、範囲内で始まる旧動作を新しい動作で置換します。添付は `assets/`、MP4 と検査 JSON は `renders/` にあります。

「`保存履歴`」で旧版または JSON を開き、保存すると新版ができます。他のウィンドウで先に保存されたら、再読み込み前に JSON をダウンロードしてください。

`JSONを保存` → `downloads/` · 0.4.10

## REA Video の解析から Capsule Cinema での組み立てまで

[![rea-video-gui 0.4.8 · 原版と差し替え映像の比較画面。2〜4秒に小道具と動作の指示があります](../assets/editor-ja.png)](../assets/editor-ja.png)

下の **マルチトラック** を押し、映像の上で **比較** を選びます。左が原版、右が差し替え版です。

1. [REA Video](https://github.com/JuneYaooo/rea-video) で `rea-video decompose ref.mp4 -o episode/package --lang en` を実行します。解析済みなら `episode` を開き、REA Video を選びます。`VIDEO.md`、対応する元動画、`video/shots/`、`breakdown.json` を残します。
2. 絵柄、構図、編集のテンポを維持し、全編の配役変更を `swaps` に登録します。20〜29 秒の P1 に「クラッカーをシャンプーの泡に変更」、M1 に「子犬が泡を渡し、子羊が猫の頭皮をやさしくもむ」と入力し、K1 でポーズを確認します。
3. **版を保存** して **保存履歴 → 依頼文をコピー** を選びます。`HANDOFF.md` と解析フォルダーのパスをエージェントに渡し、キーフレーム案と呼び出し回数の確認を依頼します。`adapt.at` は開始秒です。終了境界は同じ版の `edit.json` を参照します。

手動で進める場合は解析パッケージ全体を新しい作業場所にコピーします。[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) のルートで Python 3.12 環境を有効にし、`rea-video` を PATH に通します。以下は macOS・Linux 用です。`PKG` はコピーした `VIDEO.md` のあるフォルダーに変更してください。

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

`brief/remake_brief.md` と `brief/recipe_options.md` を確認します。汎用手順を使う場合は書き出した `remake/intent.yaml` を作業用の `$PKG/remake/intent.yaml` に反映し、画像パスを確認します。元の解析には自動反映されません。

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`--dry-run` はジョブの一覧を表示します。複数カットにまたがる単位があります。対象と費用の承認後に限り、このオプションを実際の ID（例 `--only G2`）に置き換えて一単位を試します。手持ちのクリップは元のカット番号と絶対パスで `remake/mine.json` に登録できます。

```sh
python scripts/remake_reference.py assemble "$PKG"
```

`remake/status.md` で元映像の仮置き、`remake/compare.mp4` で動作のつながり、`remake/remake.mp4` で元の音声を確認します。

## ソース、コマンド、ビルド

ソースのルートで Python 3.12、FFmpeg、FFprobe を使用します。`--version`、`--self-test`（動画と HTTP）、`--lang`（今回のみ）、`--project "/absolute/path"`（候補1件）、`--no-browser`（URL 表示）に対応します。Mac は `rea-video-gui.app/Contents/MacOS/rea-video-gui` を使います。データ先は `REA_GUI_DATA`、翻訳は `app/locales.json` です。

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang ja
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

安定版 Rust と [Tauri の前提条件](https://v2.tauri.app/start/prerequisites/) を準備し、対象 OS 上でビルドします。

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
