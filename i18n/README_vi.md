<div align="center"><h1><img src="assets/mark.svg" width="34" height="34" alt=""> rea-video-gui</h1>

[English](../README.md) | [한국어](README_ko.md) | [简体中文](README_zh.md) | [Русский](README_ru.md) | [日本語](README_ja.md) | [Español](README_es.md) | [Português](README_pt.md) | [Français](README_fr.md) | [Deutsch](README_de.md) | **Tiếng Việt** | [বাংলা](README_bn.md) | [Türkçe](README_tr.md)

## Chỉnh đúng chỗ bạn muốn. Giữ lại điều bạn thích.

Vẽ trực tiếp lên khung hình để đánh dấu vùng cần sửa và vùng cần bảo vệ. So sánh các phiên bản rồi chỉ ghép phần bạn chọn.

**Gói AI hiện có có thể giúp bạn tiết kiệm đáng kể so với API tính phí theo mức sử dụng.**<br>
Bạn có thể phân tích lại cảnh quay và yêu cầu chỉnh sửa nhiều lần trong ứng dụng AI trên máy tính mà không mất thêm phí API trong hạn mức của gói. Việc tạo video có thể phát sinh phí riêng.

[**▶ Xem hoạt hình 20 giây (tiếng Anh)**](assets/approve-en.mp4) · [Thử dự án mẫu](assets/sample/Sail.zip) · [So sánh chi phí gói AI và API](README_vi.md#subscription)

[**v0.4.10**](https://github.com/foldablezombie/rea-video-gui/releases/tag/v0.4.10) · [macOS (Apple Silicon)](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-macos-arm64.zip) · [Windows x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-windows-x64.zip) · [Linux x64](https://github.com/foldablezombie/rea-video-gui/releases/download/v0.4.10/rea-video-gui-0.4.10-linux-x64.tar.gz)

[![rea-video-gui 0.4.8 · Bản gốc và cảnh đêm đặt cạnh nhau, bên dưới là các rãnh đạo cụ và hành động từ giây 2 đến giây 4](assets/editor-vi.png)](assets/editor-vi.png)

**Giao diện đồ họa chuyên dụng cho [REA Video](https://github.com/JuneYaooo/rea-video) và [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)**

Làm lại video bằng gói AI bạn đang dùng. Đây là dự án độc lập. Mở các cảnh do REA Video phân tích trên dòng thời gian, đánh dấu vùng cần sửa và vùng cần bảo vệ, rồi gửi yêu cầu đến Capsule Cinema qua tác nhân AI trên máy.

[**So sánh các trình chỉnh sửa video bằng AI**](README_vi.md#compare) · [Vì sao nên dùng gói AI hiện tại?](README_vi.md#subscription) · [Hướng dẫn bằng hình ảnh](README_vi.md#walkthrough)

</div>

Để cài đặt, hãy gửi dòng sau cho tác nhân AI có quyền cài phần mềm trên máy.

```text
Hãy cài https://github.com/foldablezombie/rea-video-gui trên máy của tôi. Cài cả ba kỹ năng theo thứ tự trong README.
```

<div align="center">

**[Tải ví dụ · ZIP](assets/sample/Sail.zip)**　·　[Xem thành phẩm · MP4](assets/sample/Sail-edit.mp4)　·　[Hướng dẫn](guides/vi.md)

</div>

## Cách thay đổi một cảnh

1. **Tìm cảnh.** Kiểm tra các cảnh và chuyển động [REA Video](https://github.com/JuneYaooo/rea-video) đã phân tích. Trong ví dụ thuyền buồm, chọn từ giây 2 đến giây 4.
2. **Đánh dấu.** Tô bầu trời và bảo vệ con thuyền. Dán yêu cầu của các lớp đã chọn vào ứng dụng AI trên máy có quyền đọc thư mục dự án. Trình chỉnh sửa không cần khóa API.
3. **Duyệt kết quả.** Yêu cầu [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) tạo khung hình chính trước khi tạo video. So sánh bản gốc, bản dựng và bản đề xuất cạnh nhau. Kiểm tra mặt nạ và chỉ duyệt vùng trời. **Kiểm tra mặt nạ → Duyệt vùng chọn**

> Duyệt video thông thường thay toàn bộ khung hình trong đoạn đã chọn. Khi chỉ sửa một phần, hãy kiểm tra vùng bảo vệ và các khung hình neo trước khi duyệt vùng.

<a id="compare"></a>

## So sánh các trình chỉnh sửa video bằng AI

**Tích hợp trực tiếp** · Trình chỉnh sửa mở gói `VIDEO.md` của REA Video và dùng Capsule Cinema đã cài để kiểm tra `remake/jobs.json` mà không tạo video. Việc dùng chung tác nhân AI chưa đủ để xác nhận tích hợp.

| Sản phẩm | REA Video | Capsule Cinema | Kết nối AI | Tác vụ chính | Vẽ trên khung hình | Kiểm tra và áp dụng |
| --- | :---: | :---: | --- | --- | --- | --- |
| [**rea-video-gui**](../AGENTS.md) | [✓ `VIDEO.md`](../app/projects.py) | [✓ `jobs.json`](../app/planning.py) | Codex Desktop / Claude Code · Gửi yêu cầu cho tác nhân trên máy | Phân tích cảnh, đổi nhân vật và hành động | Đối tượng, hình dạng, mặt nạ sửa và bảo vệ | Kiểm tra khung hình chính rồi duyệt vùng đã loại trừ phần bảo vệ |
| [Agentcut](https://github.com/deifos/Agentcut/blob/main/README.md) | Chưa xác nhận | Chưa xác nhận | Claude Code / Codex | Phân tích và dựng lại bằng Style Spy | Bút chì trên bản xem trước | So sánh bản tham chiếu và bản dựng cạnh nhau |
| [Scarlet](https://github.com/Forward-Future/scarlet/blob/main/README.md) | Chưa xác nhận | Chưa xác nhận | Claude Code / Codex / Gemini | Dựng hội thoại, trích xuất phong cách (alpha) | Vẽ và khoanh trên khung hình hoặc đoạn | So sánh, giữ, sửa lại hoặc từ chối |
| [CNEX Cut](https://www.cnexcut.com/assistant) | Chưa xác nhận | Chưa xác nhận | Claude Desktop / Claude Code (MCP) | Tìm lời thoại, xếp đoạn và thêm phụ đề | — | Xem ngay trên dòng thời gian và hoàn tác |
| [Kadr](https://kadr.uk/en/) | Chưa xác nhận | Chưa xác nhận | Claude Code / Codex | Tự động viết kịch bản và dựng theo cấu hình kênh | — | Chỉnh dự án trước khi kết xuất |
| [MakeMyClip](https://github.com/MakeMyClip/editor/blob/main/README.md) | Chưa xác nhận | Chưa xác nhận | Claude / Codex (MCP) | Dựng theo bản chép lời, cắt khoảng lặng, phụ đề | — | Chỉnh hoặc hoàn tác trong trình duyệt |
| [ButterCut](https://buttercut.io/) | Chưa xác nhận | Chưa xác nhận | Claude | Phân loại tư liệu và dựng thô | — | Hoàn thiện trong Premiere, Final Cut hoặc Resolve |

Tên sản phẩm dẫn đến tài liệu chính thức. “Chưa xác nhận” hoặc dấu gạch ngang nghĩa là nguồn chưa xác nhận tính năng. Ngày kiểm tra 2027-01-02.

<a id="subscription"></a>

## Vì sao nên dùng gói AI hiện tại?

Nếu trình chỉnh sửa chỉ hỗ trợ khóa API tính phí theo mức sử dụng, mỗi lần sửa có thể tốn thêm tiền. **Với rea-video-gui, bạn dán yêu cầu vào ứng dụng AI trên máy và so sánh kết quả trên cùng dòng thời gian.** Tác vụ trong hạn mức gói không tốn thêm phí API.

Bạn không cần tài khoản để chỉnh sửa và so sánh trên máy. Hạn mức của gói AI vẫn áp dụng và việc tạo video có thể tính phí riêng.

### Giá trị API ước tính trên mỗi đô la phí thuê bao · Ví dụ về các gói 10–77×

Khi dùng hết hạn mức, biểu đồ ước tính mỗi đô la thuê bao tương đương 10 đô la API với OpenCode Go và 77 đô la với Claude Max 5x. ChatGPT Plus đạt 15× và Google AI Pro đạt 21×.

<p align="center">
  <img src="assets/ai-subscription-api-comparison.jpg" width="400" alt="Giá trị API ước tính trên mỗi đô la phí thuê bao">
</p>

[Adam Holter](https://x.com/AdamHoltererer/status/2124931049327083971) · Priors (Nov 23) · [Flavio Copes](https://flaviocopes.com/best-value-ai-subscription/)

Mức thấp nhất là 5× với OpenCode Go Plus. Một số ước tính dùng giá của mô hình khác. Chi phí chỉnh sửa phụ thuộc vào mô hình và mức sử dụng.

<a id="walkthrough"></a>

## Thử yêu cầu sau

**[Tải ví dụ · ZIP](assets/sample/Sail.zip)** → `Daylight` → **Open water** · 2–4 s

Nhấn **◎ Chỉ** bên dưới video rồi khoanh mặt trời. Vòng tròn chỉ đối tượng nên không cần tô kín.

**Đối tượng gốc** · Mặt trời　→　**Thay bằng** · Trăng lưỡi liềm

> Đổi mặt trời thành trăng lưỡi liềm và thêm sao. Giữ nguyên hướng đi của thuyền.

[![Chỉ · Mặt trời → Trăng lưỡi liềm · 2–4 s](assets/sketch-vi.png)](assets/sketch-vi.png)

Chỉ chọn lớp cần gửi và nhấn **Yêu cầu tác nhân**. Kiểm tra chỉ dẫn và đoạn 2–4 giây rồi nhấn **Chuẩn bị sửa**. Thay đổi chưa lưu sẽ được lưu thành phiên bản.

[![Xem lại yêu cầu · Mặt trời → Trăng lưỡi liềm · 2–4 s](assets/review-vi.png)](assets/review-vi.png)

**Yêu cầu tác nhân** → **Chuẩn bị sửa** → **Sao chép**

Chọn đoạn, nhập chỉ dẫn và kiểm tra các lớp đã đánh dấu. Dán yêu cầu cùng đường dẫn `request.json` vào ứng dụng AI trên máy có quyền đọc thư mục dự án rồi gửi. Thao tác sao chép không tự gửi dữ liệu.

## Cài đặt và khởi chạy

### Ba kỹ năng cần thiết để làm lại video bằng AI với Google Flow

- **[REA Video](https://github.com/JuneYaooo/rea-video)** · Phân tích cảnh và chuyển động, tạo `VIDEO.md`.
- **[Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema)** · Chuyển phân tích và chỉ dẫn thành công thức sản xuất, chuẩn bị khung hình chính và đoạn phim.
- **[Google Flow Skill](https://github.com/foldablezombie/google-flow-skill)** · Kiểm tra số tín dụng dự kiến trong trình duyệt, sau đó tạo và tải các đoạn phim đã duyệt bằng Google Flow mà không cần khóa API Google riêng.

Cài cả ba kỹ năng theo thứ tự trên để phân tích video gốc và tạo đoạn phim mới bằng Google Flow. Bạn có thể mở MP4, so sánh và ghép các đoạn phim có sẵn trên máy mà không cần các kỹ năng này.

### Cài bằng tác nhân AI

```text
Hãy cài https://github.com/foldablezombie/rea-video-gui trên máy của tôi.
Hãy cài phiên bản mới nhất cho hệ điều hành của tôi, FFmpeg và FFprobe, rồi cài ba kỹ năng bên dưới theo thứ tự cùng các thành phần phụ thuộc. Kiểm tra cài đặt mà không chạy tác vụ tạo nội dung có phí.
https://github.com/JuneYaooo/rea-video
https://github.com/JuneYaooo/capsule-cinema
https://github.com/foldablezombie/google-flow-skill
```

Thoát hẳn rồi mở lại tác nhân và kiểm tra xem nó có nhận cả ba kỹ năng không.

### Cài thủ công

Tải gói phù hợp với hệ điều hành từ [GitHub Releases](https://github.com/foldablezombie/rea-video-gui/releases). Giải nén toàn bộ và giữ tệp chạy cùng các thư mục đi kèm. Cài [FFmpeg](https://ffmpeg.org/download.html) kèm FFprobe và thêm cả hai lệnh vào PATH.

- **macOS · Apple Silicon**　`rea-video-gui-0.4.10-macos-arm64.zip` → `rea-video-gui.app`
- **Windows x64 · WebView2**　`rea-video-gui-0.4.10-windows-x64.zip` → `rea-video-gui.exe`
- **Linux x64 · glibc · WebKitGTK 4.1 · GStreamer**　`rea-video-gui-0.4.10-linux-x64.tar.gz` → `./rea-video-gui`

## Bắt đầu nhanh · Chuyển cảnh thứ hai sang ban đêm

1. Giải nén tệp ZIP mẫu rồi thả thư mục **Daylight** vào cửa sổ ứng dụng. Nếu có nhiều kết quả, chọn `Sail.mp4` rồi nhấn `Mở`.
2. Chọn **02 Open water** bên trái. Trong thẻ `Cảnh`, điền `Đạo cụ` và `Hành động` theo mẫu dưới đây.
   - **P1** · Trăng lưỡi liềm và sao
   - **M1** · Giữ hướng đi của thuyền. Chỉ chuyển cảnh giữa sang ban đêm.

   [![Cảnh · Open water · 2–4 s · Đạo cụ / Hành động](assets/scene-vi.png)](assets/scene-vi.png)

3. Vào `Thay hình/âm thanh` → `Thay video` và chọn `Night.mp4` trong gói mẫu. Dùng `So sánh` để kiểm tra vị trí thuyền ở hai bên.
4. Nhấn `Lưu phiên bản` để lưu chỉ dẫn. Để tạo MP4, chọn `Thay hình/âm thanh` → `Kết xuất và kiểm tra`.

Nhấn **Đa rãnh** bên dưới và chọn **So sánh** phía trên video. Bản gốc ở bên trái, đoạn thay thế ở bên phải.

![Bên trái là bản gốc, bên phải là bản dựng. Trong sáu giây thuyền lướt trên biển, chỉ đoạn từ giây 2 đến giây 4 chuyển sang ban đêm.](assets/sail.gif)

*Bên trái là bản gốc, bên phải là bản dựng. Trong sáu giây thuyền lướt trên biển, chỉ đoạn từ giây 2 đến giây 4 chuyển sang ban đêm. Dùng tệp Night.mp4 trong gói ZIP để thử mà không cần tạo video bằng AI.*

**Kiểm tra bản mẫu**　960 × 540 · 24 fps · [Báo cáo kiểm tra](assets/sample/check.json)

Đã thay các khung hình từ 48 đến 95 trong tổng số 144 khung hình. Hình và tiếng đều dài sáu giây và giải mã thành công. Video mẫu không có tiếng.

## Bạn có thể thay đổi gì?

| Mục tiêu | Cách làm |
| --- | --- |
| Thay nhân vật chính trong cả phim | Nhập hai tên và thêm ảnh tham chiếu trong `Vai diễn` để yêu cầu thay vai. |
| Chỉ đạo một hành động | Mô tả đạo cụ trên P1 và chuyển động trên M1. Kiểm tra khung hình chính trên K1. |
| Chỉ thay âm thanh | Thêm âm thanh trong `Thay hình/âm thanh` và chỉnh âm lượng của đoạn trên A1. |

## Chuyển việc cho trợ lý AI

Bạn có thể bắt đầu bằng một tệp MP4. Nếu có bản phân tích của [REA Video](https://github.com/JuneYaooo/rea-video), hãy mở gói chứa `VIDEO.md` và video gốc. Có thể dùng thêm [Capsule Cinema](https://github.com/JuneYaooo/capsule-cinema) để tạo clip mới.

| 01 · Phân tích | 02 · Chỉ dẫn | 03 · Sản xuất | 04 · Ghép và kiểm tra |
| --- | --- | --- | --- |
| REA Video | **rea-video-gui** | AI / Capsule Cinema | **rea-video-gui** |
| `VIDEO.md` | `HANDOFF.md` | MP4 / WAV | MP4 + JSON |

Sau khi lưu, chọn `Lịch sử` → `Sao chép yêu cầu cho trợ lý`. Gửi đường dẫn vừa sao chép cùng yêu cầu như sau.

> Đọc HANDOFF.md và edit.json cùng phiên bản. Tóm tắt các thay đổi ở cảnh thứ hai. Giữ nguyên bản gốc và cho tôi xem trước hai điểm nối cùng các khung hình chính chưa duyệt. Chờ tôi đồng ý trước khi tải tệp lên hoặc tạo nội dung có tính phí.

Ứng dụng mở hộp thoại của hệ điều hành khi khởi động hoặc khi mở thư mục. Trên Mac, bạn có thể chọn video hoặc thư mục trong cùng một cửa sổ. Hủy khi khởi động hoặc nhấn **▾** để chọn video, mở dự án gần đây, kéo thả thư mục hoặc chọn nơi lưu.

Theo mặc định, tác nhân tự chọn kỹ năng và phương pháp. Bạn có thể chỉ định kỹ năng cho từng bước trong cài đặt. Với chỉnh sửa từng phần hoặc sản xuất, nội dung sao chép gồm chỉ dẫn ngắn và đường dẫn đến `request.json` chứa phạm vi, tài liệu và yêu cầu phê duyệt.

Chạy yêu cầu trong ứng dụng máy tính. `$rea-video` phân tích và kiểm tra toàn bộ video. `$capsule-cinema` dùng lại kết quả để sản xuất. Khi nhận `complete.json`, hãy xem báo cáo, kiểm tra tệp còn thiếu trong mục Phân tích và lưu ZIP.

### Chỉ gửi thay đổi của bản phác thảo

**Lịch sử → Thay đổi → phiên bản → Phác thảo → Yêu cầu tùy chỉnh**

Sửa **Yêu cầu tùy chỉnh**, kiểm tra **Xem trước nội dung sao chép** và chọn **Sao chép yêu cầu**. Ứng dụng sao chép cả yêu cầu mặc định, nội dung của bạn và đường dẫn. Nội dung được lưu trên máy theo từng dự án và bước.

```text
{project} · {stage} · {units}
Chỉ sửa các đoạn có bản phác thảo đã thay đổi. Giữ nguyên nét vẽ và nhân vật. Cho tôi xem các khung hình chính trước và chờ tôi duyệt rồi mới tải lên Google Flow hoặc tạo video.
```

### Chỉ dẫn bằng lời mà không cần vẽ

Cho tác nhân biết đường dẫn dự án có thể truy cập, khoảng thời gian, hành động, những gì cần giữ và kết quả cần xem trước.

```text
Trong Remake257, từ giây 20 đến 29, thay bánh quy bằng bọt dầu gội. Chó con tạo bọt và Maru mát xa da đầu cho mèo. Giữ nguyên nét vẽ, nhân vật, bố cục và các cảnh khác. Cho tôi xem khung hình chính và chờ tôi duyệt trước khi tải lên hoặc tạo video.
```

**Tệp xuất mẫu**　[HANDOFF.md](assets/sample/vi/HANDOFF.md) · [edit.json](assets/sample/vi/edit.json) · [remake/intent.yaml](assets/sample/vi/remake/intent.yaml)

Đường dẫn đã được rút gọn. Khi sản xuất, hãy dùng các tệp bạn đã lưu.

## Công cụ và phím tắt chỉnh sửa

### Thao tác nhanh `⌘K / Ctrl+K`

Mở **☰** để xem cài đặt, phân vai, sản xuất nâng cao và lịch sử. Chọn lớp bên trái, đánh dấu bằng công cụ dưới video và nhập chỉ dẫn bên phải. Mở **•••** để áp dụng hoặc hủy chỉnh sửa.

**Lưu phiên bản** `⌘S / Ctrl+S` · ☑ **Yêu cầu tác nhân** → `request.json` · **Yêu cầu và kết quả**

**Chọn cả đoạn** · Chọn hàng loạt sẽ thêm các lớp khớp với video hiện tại. Chọn riêng các lớp từ video khác và xác nhận trước khi sao chép. Mở lại yêu cầu để so sánh kết quả nhận được.

**⚙ Tùy chọn** · macOS `⌘,` · Windows / Linux `Ctrl+,` · Chung · Ngôn ngữ hiển thị · Phím tắt · Phác thảo · Dòng thời gian · Chỉ dẫn cho tác nhân

Dự án mở ngay trên một khung vẽ. Kéo trên dải khung hình để chọn khoảng. **D** chọn bút, **Esc** bỏ công cụ và giữ các nét đã vẽ. Nhấn vào thẻ để tiếp tục với lớp đó. Sau khi áp dụng hoặc sao chép các chỉnh sửa đã chọn, bạn có thể vẽ tiếp. Hủy chỉ bỏ thay đổi kể từ lần áp dụng gần nhất.

Chọn đơn vị trên rãnh G để xem phân tích REA. Chọn mô hình và công thức trong Sản xuất, sau đó kiểm tra thay đổi với Dry Run. Đặt riêng khung đầu và cuối.

`plan.json` · `gemini/index.html` · `.video-capsule.zip`

**[Điều khiển cục bộ](../AGENTS.md)** · Bật điều khiển → Sao chép ID phiên<br>
Tác nhân trên máy này có thể đọc khung hình và trạng thái dự án, chỉnh sửa bản phác thảo và lưu thay đổi. Thao tác thủ công sẽ tạm dừng tự động hóa. Phiên kết thúc khi đổi dự án hoặc sau 15 phút không có yêu cầu.

Trong **Yêu cầu và kết quả**, nhóm các lớp từ nhiều khung hình hoặc chỉ nhập văn bản. Nhập các mục đã chọn, so sánh rồi duyệt hoặc từ chối kết quả. Dùng lịch sử để khôi phục trạng thái trước. [rea.plan/1 · JSON](assets/sample/review-plan.json)

## Câu hỏi thường gặp

### Vì sao nhập chỉ dẫn mà MP4 vẫn như cũ?

Văn bản và khung hình chính được lưu thành chỉ dẫn. Ứng dụng không tự tạo video hay tải tệp lên. Hãy thêm clip thay thế để đổi hình.

### Thả thư mục có tạo bản sao không?

Ứng dụng máy tính 0.4.10 mở bản gốc. Trình duyệt sao chép tệp được thả vào `imports/`. Dùng `Duyệt…` để mở bản gốc trong trình duyệt.

### Làm sao tiếp tục chỉnh sửa?

Mở lại đúng nguồn và vị trí lưu. Với bản sao từ 0.1, mở thư mục tương ứng trong `imports/`. Giữ cả tệp đính kèm vì JSON chỉ lưu tham chiếu.

### Vì sao chỉ có một cảnh?

Nếu thiếu dữ liệu cắt cảnh, cả video sẽ là một cảnh. Chọn đoạn thủ công hoặc đặt `timeline.json` cạnh video như trong ví dụ.

### Cách kiểm tra khi gặp lỗi?

Chạy ứng dụng với `--self-test`. Khi báo lỗi, ghi rõ hệ điều hành, phiên bản, các bước tái hiện và thông báo lỗi. Xóa đường dẫn cá nhân và địa chỉ máy chủ cục bộ.

---

**[Phím tắt, lưu trữ và đóng gói](guides/vi.md)** · [Thành phần bên thứ ba](../THIRD_PARTY.md)

`Lưu phiên bản`　`Ctrl+S` / `⌘S`　 ·　 CLI　`--lang vi` · `--project` · `--self-test` · `--no-browser`
