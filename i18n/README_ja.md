# <img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui 0.2

[English](../README.md) · [简体中文](README_zh.md) · [Русский](README_ru.md) · **日本語** · [한국어](README_ko.md) · [Español](README_es.md) · [Português](README_pt.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Tiếng Việt](README_vi.md) · [বাংলা](README_bn.md) · [Türkçe](README_tr.md)

## 変えたいカットだけを選び、前後の流れをそのまま残せます。

動画や REA Video の解析結果を開き、タイムラインで範囲を選びます。AI エージェント向けの演出指示を書いたり、手元の映像や音声を組み合わせたりできます。ローカル編集にアカウントや API キーは不要です。

**[サンプルを入手 · ZIP](assets/sample/Sail.zip)**　·　[完成動画 · MP4](assets/sample/Sail-edit.mp4)　·　[使い方](guides/ja.md)

![左が原版、右が編集版です。6秒間のうち、2〜4秒だけを夜のシーンに差し替えました。](assets/sail.gif)

*左が原版、右が編集版です。6秒間のうち、2〜4秒だけを夜のシーンに差し替えました。*

## インストールと起動

[GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2) からお使いの OS 用のファイルをダウンロードしてすべて展開し、実行ファイルと同梱フォルダーを一緒に保管してください。[FFmpeg](https://ffmpeg.org/download.html) をインストールし、ffmpeg と ffprobe の両方に PATH を通してください。

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui`

## まずは2番目のカットを夜にしてみましょう

1. サンプルの ZIP を展開し、**Daylight** フォルダーをアプリのウィンドウにドロップします。候補が複数あれば `Sail.mp4` を選び、`開く` を押します。
2. 左の **02 Open water** を選び、`シーン` の `小道具` と `動作` に下の例を入力します。
   - **P1** · 三日月と星
   - **M1** · 船の進路はそのままに、中央のカットだけ夜にしてください。
3. `メディア` → `映像を置換` から同梱の `Night.mp4` を選び、`比較` で左右の帆船の位置が合っているか確認します。
4. `引き継ぎを保存` で指示を保存します。MP4 を作成するには `メディア` → `全体を書き出して検査` を選びます。

![原版と差し替え映像の比較画面。2〜4秒に小道具と動作の指示があります](assets/editor-ja.png)

**サンプルの検査結果**　960 × 540 · 24 fps · [検査記録](assets/sample/check.json)

全144フレームのうち48〜95番を置換しました。映像と音声はどちらも6秒で、デコード検査に合格しました。音声は無音です。

## どんな編集ができますか？

| 目的 | 操作 |
| --- | --- |
| 全編の主役を変更 | `配役` に変更前後の名前と参考画像を登録して交代を指示します。 |
| 一場面の動きを指定 | P1 に小道具、M1 に動作を入力し、K1 でキーフレームを確認します。 |
| 音声だけを差し替え | `メディア` で音声を追加し、A1 で区間の音量を合わせます。 |

## AI エージェントに引き継ぐ

通常の MP4 だけでも始められます。[REA Video](https://github.com/JuneYaooo/rea-video) の解析結果がある場合は `VIDEO.md` と元動画が入ったパッケージを開きます。新しいクリップの制作には [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) も利用できます。

| 01 · 解析 | 02 · 演出指示 | 03 · 制作 | 04 · 編集と検査 |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

保存後、`保存履歴` → `依頼文をコピー` を選びます。コピーしたパスに次の依頼を添えてください。

> HANDOFF.md と同じ版の edit.json を読み、2番目のカットの変更点をまとめてください。原版を保ち、前後のつなぎと未確認のキーフレームを先に見せてください。アップロードや有料生成は承認を待ってください。

**出力例**　[HANDOFF.md](assets/sample/ja/HANDOFF.md) · [edit.json](assets/sample/ja/edit.json) · [remake/intent.yaml](assets/sample/ja/remake/intent.yaml)

パスは例示用に短縮しています。制作にはご自身で保存したファイルを使ってください。

## よくある質問

### 指示を書いても MP4 が変わらないのはなぜですか？

テキストとキーフレームは制作指示です。アプリは動画の生成や外部への送信を行いません。映像を変えるにはクリップを差し替えてください。

### ドロップするとコピーされますか？

デスクトップ版 0.2 は元の場所から開きます。ブラウザーでは `imports/` にコピーされます。元の場所から開くには `参照…` を使います。

### 前の作業を再開するには？

同じ元動画と保存先を開きます。0.1 のコピーは `imports/` 内から選びます。JSON は添付ファイルを参照するだけなので、実ファイルも保管してください。

### カットが一つしかないのはなぜですか？

カット情報がない動画は全体で1カットです。手動で範囲を選ぶか、例のように動画と同じ場所に `timeline.json` を置きます。

### 不具合の原因を調べるには？

起動ファイルに `--self-test` を付けて基本動作を確認します。報告には OS、バージョン、再現手順とエラー内容を添え、個人のパスとローカルサーバーの URL は削除してください。

---

**[ショートカット・保存先・ビルド](guides/ja.md)** · [外部コンポーネント](../THIRD_PARTY.md)

`引き継ぎを保存`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang ja` · `--project` · `--self-test` · `--no-browser`
