# rea-video-gui 0.4.10 · Hướng dẫn

[← README](../README_vi.md)

[English](en.md) · [한국어](ko.md) · [日本語](ja.md) · [简体中文](zh.md) · [Русский](ru.md) · [Español](es.md) · [Português](pt.md) · [Français](fr.md) · [Deutsch](de.md) · **Tiếng Việt** · [বাংলা](bn.md) · [Türkçe](tr.md)

## Hướng dẫn bằng hình ảnh

**[Tải ví dụ · ZIP](../assets/sample/Sail.zip)**

### 1 · Open water · 2–4 s

Giải nén tệp ZIP mẫu rồi thả thư mục **Daylight** vào cửa sổ ứng dụng. Nếu có nhiều kết quả, chọn `Sail.mp4` rồi nhấn `Mở`.

Chọn **Open water** ở bên trái. Trong **Cảnh**, kiểm tra đoạn từ giây 2 đến giây 4 rồi nhập đạo cụ và hành động.

[![Cảnh · Open water · 2–4 s · Đạo cụ / Hành động](../assets/scene-vi.png)](../assets/scene-vi.png)

### 2 · Chỉ

Nhấn **◎ Chỉ** bên dưới video rồi khoanh mặt trời. Vòng tròn chỉ đối tượng nên không cần tô kín.

**Đối tượng gốc** · Mặt trời　→　**Thay bằng** · Trăng lưỡi liềm

> Đổi mặt trời thành trăng lưỡi liềm và thêm sao. Giữ nguyên hướng đi của thuyền.

[![Chỉ · Mặt trời → Trăng lưỡi liềm · 2–4 s](../assets/sketch-vi.png)](../assets/sketch-vi.png)

### 3 · Xem lại yêu cầu

Chỉ chọn lớp cần gửi và nhấn **Yêu cầu tác nhân**. Kiểm tra chỉ dẫn và đoạn 2–4 giây rồi nhấn **Chuẩn bị sửa**. Thay đổi chưa lưu sẽ được lưu thành phiên bản.

[![Xem lại yêu cầu · Mặt trời → Trăng lưỡi liềm · 2–4 s](../assets/review-vi.png)](../assets/review-vi.png)

**Yêu cầu tác nhân** → **Chuẩn bị sửa** → **Sao chép**

Chọn đoạn, nhập chỉ dẫn và kiểm tra các lớp đã đánh dấu. Dán yêu cầu cùng đường dẫn `request.json` vào ứng dụng AI trên máy có quyền đọc thư mục dự án rồi gửi. Thao tác sao chép không tự gửi dữ liệu.

### 0.4.10 · Thao tác nhanh `⌘K / Ctrl+K`

Mở **☰** để xem cài đặt, phân vai, sản xuất nâng cao và lịch sử. Chọn lớp bên trái, đánh dấu bằng công cụ dưới video và nhập chỉ dẫn bên phải. Mở **•••** để áp dụng hoặc hủy chỉnh sửa.

**Lưu phiên bản** `⌘S / Ctrl+S` · ☑ **Yêu cầu tác nhân** → `request.json` · **Yêu cầu và kết quả**

**Chọn cả đoạn** · Chọn hàng loạt sẽ thêm các lớp khớp với video hiện tại. Chọn riêng các lớp từ video khác và xác nhận trước khi sao chép. Mở lại yêu cầu để so sánh kết quả nhận được.

Ứng dụng mở hộp thoại của hệ điều hành khi khởi động hoặc khi mở thư mục. Trên Mac, bạn có thể chọn video hoặc thư mục trong cùng một cửa sổ. Hủy khi khởi động hoặc nhấn **▾** để chọn video, mở dự án gần đây, kéo thả thư mục hoặc chọn nơi lưu.

Chỉnh sửa video và bản phân tích REA Video trên máy, sau đó lưu chỉ dẫn từng cảnh cho trợ lý. Gói có Python, Pillow, PyYAML. Không cần tài khoản, khóa API hay cài REA Video hoặc Capsule Cinema.

Tải gói phù hợp với hệ điều hành từ [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Giải nén toàn bộ và giữ tệp chạy cùng các thư mục đi kèm. Cài [FFmpeg](https://ffmpeg.org/download.html) kèm FFprobe và thêm cả hai lệnh vào PATH.

Chọn đơn vị trên rãnh G để xem phân tích REA. Chọn mô hình và công thức trong Sản xuất, sau đó kiểm tra thay đổi với Dry Run. Đặt riêng khung đầu và cuối.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Điều khiển cục bộ](../../AGENTS.md)** · Bật điều khiển → Sao chép ID phiên  
Tác nhân trên máy này có thể đọc khung hình và trạng thái dự án, chỉnh sửa bản phác thảo và lưu thay đổi. Thao tác thủ công sẽ tạm dừng tự động hóa. Phiên kết thúc khi đổi dự án hoặc sau 15 phút không có yêu cầu.

**⚙ Tùy chọn** · macOS `⌘,` · Windows / Linux `Ctrl+,`

Chung · Ngôn ngữ hiển thị · Phím tắt · Phác thảo · Dòng thời gian · Chỉ dẫn cho tác nhân

Theo mặc định, tác nhân tự chọn kỹ năng và phương pháp. Bạn có thể chỉ định kỹ năng cho từng bước trong cài đặt. Với chỉnh sửa từng phần hoặc sản xuất, nội dung sao chép gồm chỉ dẫn ngắn và đường dẫn đến `request.json` chứa phạm vi, tài liệu và yêu cầu phê duyệt.

## Yêu cầu · 0.4.10

Chạy yêu cầu trong ứng dụng máy tính. `$rea-video` phân tích và kiểm tra toàn bộ video. `$capsule-cinema` dùng lại kết quả để sản xuất. Khi nhận `complete.json`, hãy xem báo cáo, kiểm tra tệp còn thiếu trong mục Phân tích và lưu ZIP.

Trong **Yêu cầu và kết quả**, nhóm các lớp từ nhiều khung hình hoặc chỉ nhập văn bản. Nhập các mục đã chọn, so sánh rồi duyệt hoặc từ chối kết quả. Dùng lịch sử để khôi phục trạng thái trước.

**Nhập kế hoạch** → [review-plan.json](../assets/sample/review-plan.json) · **So sánh kết quả** → **Lịch sử duyệt**

Duyệt video sẽ thay toàn bộ hình trong đoạn này. Giữ nguyên âm thanh.

## 0.4.10 · D / X / Enter

**Thêm chỉnh sửa** · **Thuộc tính** · **Khoảng chỉnh sửa** · **Khoảng làm việc** · **Ẩn rãnh trống**

Dự án mở ngay trên một khung vẽ. Kéo trên dải khung hình để chọn khoảng. **D** chọn bút, **Esc** bỏ công cụ và giữ các nét đã vẽ. Nhấn vào thẻ để tiếp tục với lớp đó. Sau khi áp dụng hoặc sao chép các chỉnh sửa đã chọn, bạn có thể vẽ tiếp. Hủy chỉ bỏ thay đổi kể từ lần áp dụng gần nhất.

Dùng **Option/Alt + con lăn** hoặc **[ / ]** để chỉnh cỡ cọ. Kéo số để di chuyển và nhấp vào chỗ trống để đóng ghi chú. Mở bản xem trước cuối cùng sẽ lưu các chỉnh sửa.

**B** Bút · **E** Tẩy · **P** Đa giác · **M** Cọ chuyển động · **T** Văn bản

**V** Chọn · **X** Thay thế · **Shift+B** Thêm · **Shift+E** Xóa · **Shift+P** Bảo vệ · **Shift+M** Hành động · **Shift+T** Ghi chú

**Nâng cao** → **L** Chọn tự do · **P** Đa giác · **Space** Di chuyển · **▦** Bảng phân cảnh

Chỉnh sửa → Chọn tất cả → Sao chép mục đã chọn → Xem trước nội dung sao chép → Sao chép

`sketches/<id>/directions.json` · `CHANGES.md` · `changes.json` · `changes/<stage>.json`

### Chỉ gửi thay đổi của bản phác thảo

**Lịch sử → Thay đổi → phiên bản → Phác thảo → Yêu cầu tùy chỉnh**

Sửa **Yêu cầu tùy chỉnh**, kiểm tra **Xem trước nội dung sao chép** và chọn **Sao chép yêu cầu**. Ứng dụng sao chép cả yêu cầu mặc định, nội dung của bạn và đường dẫn. Nội dung được lưu trên máy theo từng dự án và bước.

```text
{project} · {stage} · {units}
Chỉ sửa các đoạn có bản phác thảo đã thay đổi. Giữ nguyên nét vẽ và nhân vật. Cho tôi xem các khung hình chính trước và chờ tôi duyệt rồi mới tải lên Google Flow hoặc tạo video.
```

Khi sao chép, ứng dụng nhớ nội dung cho dự án và bước này. Để trống nếu chỉ muốn sao chép yêu cầu mặc định.

`{project}` → Remake257 · `{stage}` → Phác thảo · `{units}` → G7, G8, G9, G10 · `{version}` → 20261230-105000-123456

Nội dung mới hoặc đã sửa trong **Chỉ đạo** nằm ở trường `note` của `changes/sketch.json`. Ghi chú không đổi có thể bị lược bỏ. Hãy nhắc lại các yêu cầu quan trọng trong cuộc trò chuyện. Ứng dụng sao chép đường dẫn nên tác nhân cần có quyền truy cập tệp và phiên bản gốc.

### Chỉ dẫn bằng lời mà không cần vẽ

Cho tác nhân biết đường dẫn dự án có thể truy cập, khoảng thời gian, hành động, những gì cần giữ và kết quả cần xem trước.

```text
Trong Remake257, từ giây 20 đến 29, thay bánh quy bằng bọt dầu gội. Chó con tạo bọt và Maru mát xa da đầu cho mèo. Giữ nguyên nét vẽ, nhân vật, bố cục và các cảnh khác. Cho tôi xem khung hình chính và chờ tôi duyệt trước khi tải lên hoặc tạo video.
```

## Khởi động

Giải nén toàn bộ gói và giữ nguyên cấu trúc. Trình biên tập mở trong cửa sổ Tauri 2 riêng.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe` · WebView2
- **Linux x64 · glibc**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui` · WebKitGTK 4.1 + GStreamer

```sh
tar -xzf rea-video-gui-0.4.10-linux-x64.tar.gz
cd rea-video-gui-0.4.10-linux-x64
./rea-video-gui
```

Lưu trước khi đóng và nhấn **⏻** để thoát. Trên Mac, nhấn biểu tượng Dock để trở lại cửa sổ.

Lựa chọn ngôn ngữ được lưu. Chế độ tự động theo trình duyệt và dùng tiếng Anh nếu không khớp. Hãy lưu trước khi đổi.

## Mở dự án

Thả thư mục vào màn hình đầu hoặc hộp thoại mở thư mục. Ứng dụng mở trực tiếp thư mục gốc mà không sao chép. Nếu có nhiều lựa chọn, chọn một rồi nhấn **Mở**.

Dùng lại cùng nguồn và nơi lưu để tiếp tục lịch sử. Trong trình duyệt, thao tác thả vẫn sao chép vào `imports/`. Hãy giữ các bản sao cũ với lịch sử riêng.

- MP4, MOV, M4V và WebM tùy trình duyệt. Nên dùng MP4 với H.264 và AAC. Nếu thiếu dữ liệu cảnh, toàn bộ video là một cảnh.
- REA cần `VIDEO.md` hoặc `package/VIDEO.md` phiên bản 1 và video gốc. Ứng dụng đọc `video/shots/01.md` hoặc `work/ref.json` tương ứng và `remake/intent.yaml`. Video cơ sở khác phải cùng độ phân giải, tốc độ và số khung hình.
- Tìm lần lượt trong `output/flow`, `flow`, `out`, `output`. Tệp `timeline.json` cạnh video có thể cung cấp danh sách cảnh với `start` và `duration` theo giây khi tổng thời lượng khớp.

## Chỉnh sửa và xuất

1. Trong `Cài đặt` chọn giữ, đổi hoặc bỏ từng mục trong 15 mục. Mô tả thay đổi. Nhập tên cũ, tên mới và ảnh tham chiếu trong `Vai diễn`.
2. Chọn cảnh hoặc kéo để đánh dấu đoạn. Trong `Cảnh` nhập vai, đạo cụ, hành động, lời thoại và hiệu ứng. Ví dụ từ giây 2 đến 4, nhân vật dùng hai tay hứng bọt xà phòng.
3. Kiểm tra `Khung chính` và đặt trạng thái. Sao chép câu lệnh hình ảnh và video từ `Câu lệnh`. So sánh cạnh nhau, gạt hoặc chồng hình. Bấm `Lưu phiên bản`. Ứng dụng không tải tệp lên hay gọi dịch vụ tạo nội dung.
4. Trong `Thay hình/âm thanh` thay hình và âm thanh riêng, chỉnh âm lượng rồi chọn `Xuất đoạn MP4` hoặc `Kết xuất và kiểm tra`. MP4 chỉ phản ánh chỉnh sửa tư liệu. Mỗi tệp PNG/JPG, MP4/MOV hoặc WAV/MP3/M4A tối đa 150 MB. Đoạn ngắn được bù bằng khung cuối hoặc im lặng. Ứng dụng kiểm tra khung, kích thước, tốc độ, thời lượng âm thanh và giải mã.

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
| Lưu phiên bản | Ctrl+S | ⌘S |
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

`Tải JSON` → `downloads/` · 0.4.10

## Từ phân tích bằng REA Video đến dựng phim với Capsule Cinema

[![rea-video-gui 0.4.8 · Bản gốc và cảnh đêm đặt cạnh nhau, bên dưới là các rãnh đạo cụ và hành động từ giây 2 đến giây 4](../assets/editor-vi.png)](../assets/editor-vi.png)

Nhấn **Đa rãnh** bên dưới và chọn **So sánh** phía trên video. Bản gốc ở bên trái, đoạn thay thế ở bên phải.

1. Trong môi trường [REA Video](https://github.com/JuneYaooo/rea-video), chạy `rea-video decompose ref.mp4 -o episode/package --lang en`. Nếu đã có bản phân tích, mở `episode` và chọn REA Video. Giữ `VIDEO.md`, video gốc tương ứng, `video/shots/` và `breakdown.json` cùng nhau.
2. Giữ nét vẽ, bố cục và nhịp dựng. Dùng `swaps` cho nhân vật thay trên toàn phim. Từ giây 20 đến 29, thay bánh quy bằng bọt dầu gội trên P1. Trên M1, ghi cảnh chó con đưa bọt để cừu xoa nhẹ đầu mèo. Kiểm tra tư thế trên K1.
3. Chọn **Lưu phiên bản** rồi **Lịch sử → Sao chép yêu cầu cho trợ lý**. Gửi đường dẫn đến `HANDOFF.md` và thư mục phân tích cho trợ lý. Yêu cầu xem trước kế hoạch khung hình chính và số lần gọi mô hình. `adapt.at` đánh dấu điểm đầu. Xem điểm cuối trong `edit.json` cùng phiên bản.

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
