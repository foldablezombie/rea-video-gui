# rea-video-gui 0.2 · 使い方

[← README](../README_ja.md)

[English](en.md) · [한국어](ko.md) · **日本語** · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · [Tiếng Việt](vi.md) · [বাংলা](bn.md) · [Türkçe](tr.md)

通常の動画や REA Video の解析結果をローカルで編集し、カットごとの制作指示をエージェント用に保存します。Python、Pillow、PyYAML を同梱しています。アカウント、API キー、REA Video や Capsule Cinema のインストールは不要です。

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2) からお使いの OS 用のファイルをダウンロードしてすべて展開し、実行ファイルと同梱フォルダーを一緒に保管してください。[FFmpeg](https://ffmpeg.org/download.html) をインストールし、ffmpeg と ffprobe の両方に PATH を通してください。

## 起動

アーカイブをすべて展開し、ファイルをまとめたまま起動します。Tauri 2 の専用ウィンドウで編集できます。

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

閉じる前に保存し、**⏻** で終了します。Mac では Dock のアイコンでウィンドウに戻れます。

起動時はブラウザの優先言語のうち、対応する最上位の言語を使います。pt-BR はポルトガル語、zh-TW は簡体字中国語になります。判定できない場合は英語です。保存後に自動または任意の言語を選べます。手動設定は現在のタブと新しい指示書に適用し、入力内容や既存の解析は保持します。

## プロジェクトを開く

開始画面かフォルダー選択画面にフォルダーをドロップすると、コピーせずに元の場所から開きます。候補が複数ある場合は一つ選択して **開く** を押します。

同じ元動画と保存先で履歴を再開できます。ブラウザ版ではドロップしたファイルを `imports/` にコピーします。以前のコピーとその履歴は別に保管してください。

- MP4、MOV、M4V、WebM の再生はブラウザに依存します。H.264 と AAC の MP4 を推奨します。カット情報がなければ動画全体を1カットとして開きます。
- REA はバージョン1の `VIDEO.md` または `package/VIDEO.md` と元動画が必要です。`video/shots/01.md` または対応する `work/ref.json` と、`remake/intent.yaml` を読み込みます。別の基準動画は解像度・フレームレート・総フレーム数を合わせてください。
- `output/flow`、`flow`、`out`、`output` の順に探します。動画と同じ場所の `timeline.json` で、秒単位の `start` と `duration` を含み全体の長さが一致する配列を使えます。

## 編集と出力

1. 「`全体設定`」で15項目の維持・変更・除外を決め、変更内容を書きます。「`配役`」で変更前後の名前と参照画像を登録します。
2. カットを選ぶか範囲をドラッグし、「`シーン`」で配役、小道具、動作、台詞、効果音を入力します。例えば2〜4秒に石けんの泡を両手ですくう動作を指定します。
3. 「`キーフレーム`」で画像を確認して状態を設定し、「`AI 指示`」で画像と動画のプロンプトをコピーします。左右、ワイプ、重ね合わせで比較し、「`引き継ぎを保存`」を押します。外部送信や生成サービスの呼び出しは行いません。
4. 「`メディア`」で映像と音声を個別に置換し、音量を調整して「`区間をMP4に書き出す`」か「`全体を書き出して検査`」を選びます。MP4 に反映されるのは実素材の編集です。PNG/JPG、MP4/MOV、WAV/MP3/M4A を各150 MBまで添付できます。不足分は最終フレームか無音で補い、枚数、解像度、速度、音声の長さ、デコードを検査します。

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
| 引き継ぎを保存 | Ctrl+S | ⌘S |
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

`JSONを保存` → `downloads/` · 0.2

## REA Video の解析から Capsule Cinema での組み立てまで

![カット11の左右比較、REA 解析とマルチトラックタイムライン](../assets/editor.png)

*v0.1* · 左でカットを選ぶと右に REA の解析が表示されます。中央で映像を比較し、下のトラックで変更範囲を指定します。

1. [REA Video](https://github.com/JuneYaooo/rea-video) で `rea-video decompose ref.mp4 -o episode/package --lang en` を実行します。解析済みなら `episode` を開き、REA Video を選びます。`VIDEO.md`、対応する元動画、`video/shots/`、`breakdown.json` を残します。
2. 絵柄、構図、編集のテンポを維持し、全編の配役変更を `swaps` に登録します。20〜29 秒の P1 に「クラッカーをシャンプーの泡に変更」、M1 に「子犬が泡を渡し、子羊が猫の頭皮をやさしくもむ」と入力し、K1 でポーズを確認します。
3. **引き継ぎを保存** して **保存履歴 → 依頼文をコピー** を選びます。`HANDOFF.md` と解析フォルダーのパスをエージェントに渡し、キーフレーム案と呼び出し回数の確認を依頼します。`adapt.at` は開始秒です。終了境界は同じ版の `edit.json` を参照します。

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
