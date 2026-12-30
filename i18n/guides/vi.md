# rea-video-gui 0.2 · Hướng dẫn

[← README](../README_vi.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · **Tiếng Việt** · [বাংলা](bn.md) · [Türkçe](tr.md)

Chỉnh sửa video và bản phân tích REA Video trên máy, sau đó lưu chỉ dẫn từng cảnh cho trợ lý. Gói có Python, Pillow, PyYAML. Không cần tài khoản, khóa API hay cài REA Video hoặc Capsule Cinema.

Tải gói phù hợp với hệ điều hành từ [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.2). Giải nén toàn bộ và giữ tệp chạy cùng các thư mục đi kèm. Cài [FFmpeg](https://ffmpeg.org/download.html) kèm FFprobe và thêm cả hai lệnh vào PATH.

## Khởi động

Giải nén toàn bộ gói và giữ nguyên cấu trúc. Trình biên tập mở trong cửa sổ Tauri 2 riêng.

- **macOS · Apple Silicon**　`rea-video-gui-0.2-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.2-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.2-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.2-linux-x64.tar.gz
cd rea-video-gui-0.2-linux-x64
./rea-video-gui
```

Lưu trước khi đóng và nhấn **⏻** để thoát. Trên Mac, nhấn biểu tượng Dock để trở lại cửa sổ.

Khi khởi động, ứng dụng chọn ngôn ngữ được hỗ trợ đầu tiên trong danh sách ưu tiên của trình duyệt. pt-BR dùng tiếng Bồ Đào Nha, zh-TW dùng tiếng Trung giản thể. Nếu không phát hiện được, ứng dụng dùng tiếng Anh. Hãy lưu trước khi đổi ngôn ngữ hoặc chọn Tự động. Lựa chọn áp dụng cho thẻ này và chỉ dẫn mới. Nội dung đã nhập và phân tích cũ được giữ nguyên.

## Mở dự án

Thả thư mục vào màn hình đầu hoặc hộp thoại mở thư mục. Ứng dụng mở trực tiếp thư mục gốc mà không sao chép. Nếu có nhiều lựa chọn, chọn một rồi nhấn **Mở**.

Dùng lại cùng nguồn và nơi lưu để tiếp tục lịch sử. Trong trình duyệt, thao tác thả vẫn sao chép vào `imports/`. Hãy giữ các bản sao cũ với lịch sử riêng.

- MP4, MOV, M4V và WebM tùy trình duyệt. Nên dùng MP4 với H.264 và AAC. Nếu thiếu dữ liệu cảnh, toàn bộ video là một cảnh.
- REA cần `VIDEO.md` hoặc `package/VIDEO.md` phiên bản 1 và video gốc. Ứng dụng đọc `video/shots/01.md` hoặc `work/ref.json` tương ứng và `remake/intent.yaml`. Video cơ sở khác phải cùng độ phân giải, tốc độ và số khung hình.
- Tìm lần lượt trong `output/flow`, `flow`, `out`, `output`. Tệp `timeline.json` cạnh video có thể cung cấp danh sách cảnh với `start` và `duration` theo giây khi tổng thời lượng khớp.

## Chỉnh sửa và xuất

1. Trong `Cài đặt` chọn giữ, đổi hoặc bỏ từng mục trong 15 mục. Mô tả thay đổi. Nhập tên cũ, tên mới và ảnh tham chiếu trong `Vai diễn`.
2. Chọn cảnh hoặc kéo để đánh dấu đoạn. Trong `Cảnh` nhập vai, đạo cụ, hành động, lời thoại và hiệu ứng. Ví dụ từ giây 2 đến 4, nhân vật dùng hai tay hứng bọt xà phòng.
3. Kiểm tra `Khung chính` và đặt trạng thái. Sao chép câu lệnh hình ảnh và video từ `Câu lệnh`. So sánh cạnh nhau, gạt hoặc chồng hình. Bấm `Lưu chỉ dẫn`. Ứng dụng không tải tệp lên hay gọi dịch vụ tạo nội dung.
4. Trong `Tư liệu` thay hình và âm thanh riêng, chỉnh âm lượng rồi chọn `Xuất đoạn MP4` hoặc `Kết xuất và kiểm tra`. MP4 chỉ phản ánh chỉnh sửa tư liệu. Mỗi tệp PNG/JPG, MP4/MOV hoặc WAV/MP3/M4A tối đa 150 MB. Đoạn ngắn được bù bằng khung cuối hoặc im lặng. Ứng dụng kiểm tra khung, kích thước, tốc độ, thời lượng âm thanh và giải mã.

### Dòng thời gian · Phím tắt

Thời gian hiển thị theo phút, giây và khung. Không gồm khung kết thúc. R chỉ đọc. Kéo khối để di chuyển và kéo mép để cắt. Các đoạn trên cùng rãnh không được chồng nhau. Khóa để tránh sửa, tắt rãnh để loại khỏi chỉ dẫn và bản xuất.

**R** Nguồn REA · **V1** Video · **C1** Vai diễn · **P1** Đạo cụ · **M1** Hành động · **K1** Khung chính · **T1** Lời thoại · **S1** Hiệu ứng · **A1** Âm thanh

| Sửa | Windows / Linux | macOS |
| --- | --- | --- |
| Phát / dừng | Space | Space |
| Khung trước / sau | ← → | ← → |
| Tua ngược / dừng / phát | J K L | J K L |
| Khung đầu / cuối | I O | I O |
| Phát vùng chọn | / | / |
| Tách | Ctrl+B | ⌘B |
| Nhân đôi | Ctrl+D | ⌘D |
| Hoàn tác | Ctrl+Z | ⌘Z |
| Làm lại | Ctrl+Shift+Z | ⇧⌘Z |
| Lưu chỉ dẫn | Ctrl+S | ⌘S |
| Xóa khối | Delete / Backspace | Delete / Backspace |
| Bám vào cạnh | S | S |
| Phóng to / thu nhỏ | + / − | + / − |
| Vừa khung | 0 | 0 |
| Phím tắt | Shift+/ | Shift+/ |

Esc thoát ô nhập. Nhấn J hoặc L nhiều lần để đạt 4×. Giữ Alt hoặc Option khi kéo để bỏ qua bám cạnh.

## Lịch sử

Mở cùng nguồn và nơi lưu để lấy bản mới nhất. Mặc định dùng `projects/<id>`. Nơi tùy chọn dùng `rea-video-gui/<id>` và không di chuyển lịch sử. Giữ bản gốc cùng tệp đính kèm vì JSON chỉ chứa tham chiếu.

| OS | Nơi lưu |
| --- | --- |
| macOS | `~/Library/Application Support/rea-video-gui` |
| Windows | `%LOCALAPPDATA%\rea-video-gui` |
| Linux | `$XDG_DATA_HOME/rea-video-gui` / `~/.local/share/rea-video-gui` |

Gửi đường dẫn `HANDOFF.md` mới nhất cho trợ lý. Mỗi `exports/<version>/` có chỉ dẫn, `edit.json` và `remake/intent.yaml` chứa swaps và adapt. `adapt.at` là điểm đầu. Xem điểm cuối và phạm vi khung trong edit.json. Hành động mới thay hành động cũ bắt đầu trong đoạn. Tệp đính kèm ở `assets/`, MP4 và JSON kiểm tra ở `renders/`.

Mở bản cũ hoặc nhập JSON qua `Lịch sử`. Lưu tạo bản mới. Nếu cửa sổ khác đã lưu, hãy tải JSON trước khi làm mới.

`Tải JSON` → `downloads/` · 0.2

## Từ phân tích bằng REA Video đến dựng phim với Capsule Cinema

![Cảnh 11 trong chế độ so sánh, bảng phân tích REA và dòng thời gian nhiều lớp](../assets/editor.png)

*v0.1* · Chọn cảnh ở bên trái để đọc phân tích REA bên phải. So sánh hình ảnh ở giữa và đặt khoảng thời gian trên các rãnh bên dưới.

1. Trong môi trường [REA Video](https://github.com/JuneYaooo/rea-video), chạy `rea-video decompose ref.mp4 -o episode/package --lang en`. Nếu đã có bản phân tích, mở `episode` và chọn REA Video. Giữ `VIDEO.md`, video gốc tương ứng, `video/shots/` và `breakdown.json` cùng nhau.
2. Giữ nét vẽ, bố cục và nhịp dựng. Dùng `swaps` cho nhân vật thay trên toàn phim. Từ giây 20 đến 29, thay bánh quy bằng bọt dầu gội trên P1. Trên M1, ghi cảnh chó con đưa bọt để cừu xoa nhẹ đầu mèo. Kiểm tra tư thế trên K1.
3. Chọn **Lưu chỉ dẫn** rồi **Lịch sử → Sao chép yêu cầu cho trợ lý**. Gửi đường dẫn đến `HANDOFF.md` và thư mục phân tích cho trợ lý. Yêu cầu xem trước kế hoạch khung hình chính và số lần gọi mô hình. `adapt.at` đánh dấu điểm đầu. Xem điểm cuối trong `edit.json` cùng phiên bản.

Để tự thực hiện, sao chép toàn bộ gói phân tích sang thư mục mới. Tại thư mục gốc của [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema), kích hoạt môi trường Python 3.12 và thêm `rea-video` vào PATH. Trên macOS hoặc Linux, đặt `PKG` thành thư mục chứa bản sao `VIDEO.md`.

```sh
PKG="/absolute/path/to/episode-v2/package"
python scripts/video_package.py check "$PKG" &&
python scripts/remake_reference.py start "$PKG" -o "${PKG%/*}/brief"
```

Đọc `brief/remake_brief.md` và `brief/recipe_options.md`. Với quy trình chung, gộp nội dung đã sửa từ `remake/intent.yaml` vừa xuất vào `$PKG/remake/intent.yaml` rồi kiểm tra đường dẫn ảnh. Trình biên tập giữ nguyên gói gốc.

```sh
rea-video plan "$PKG" &&
python scripts/remake_reference.py prepare "$PKG" &&
python scripts/remake_reference.py run "$PKG/remake/jobs.json" --dry-run
```

`--dry-run` chỉ liệt kê công việc. Một đơn vị có thể bao gồm nhiều cảnh. Khi phạm vi và chi phí đã được duyệt, thay tùy chọn này bằng mã thực như `--only G2` để thử một đơn vị. Với clip có sẵn, khai báo số cảnh gốc và đường dẫn tuyệt đối trong `remake/mine.json`.

```sh
python scripts/remake_reference.py assemble "$PKG"
```

Xem các cảnh tạm dùng hình gốc trong `remake/status.md`, kiểm tra điểm nối trong `remake/compare.mp4` và nghe lại âm thanh gốc trong `remake/remake.mp4`.

## Mã nguồn, dòng lệnh và đóng gói

Dùng Python 3.12, FFmpeg và FFprobe tại thư mục gốc. Các tùy chọn gồm `--version`, `--self-test` (video và HTTP), `--lang` (lần mở này), `--project "/absolute/path"` (một kết quả) và `--no-browser` (hiện URL). Trên Mac dùng `rea-video-gui.app/Contents/MacOS/rea-video-gui`. Đặt `REA_GUI_DATA` cho thư mục dữ liệu. Bản dịch ở `app/locales.json`.

```sh
python -m pip install -r requirements.txt
python -B -X utf8 app/launch.py --self-test
python -B -X utf8 -m unittest discover -s tests -v
python -B -X utf8 app/launch.py --lang vi
```

`--lang`　`auto` · `en` · `zh` · `ru` · `ja` · `ko` · `es` · `pt` · `fr` · `de` · `vi` · `bn` · `tr`

Cài Rust ổn định và [các thành phần cần thiết của Tauri](https://v2.tauri.app/start/prerequisites/). Biên dịch trên hệ điều hành đích.

```sh
python packaging/build.py windows-x64
python packaging/build.py linux-x64
python packaging/build.py macos-arm64
```

[THIRD_PARTY.md](../../THIRD_PARTY.md)
