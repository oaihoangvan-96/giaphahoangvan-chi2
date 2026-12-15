# 04 - Trợ lý AI, Đề xuất Bổ sung và PWA

Phân tích phần hỏi đáp AI (`L2171–L2260`), gửi đề xuất cập nhật dữ liệu (`L2263–L2326`, `L2481–L2646`), và hệ thống PWA (`L2387–L2480`) trong [index.html](../index.html).

---

## 1. Trợ lý AI Tra cứu Gia phả (`askGroqAI`, `L2171–L2260`)

- **Kiến trúc Proxy:** trình duyệt không gọi thẳng API Groq mà gửi `POST` tới Cloudflare Worker `https://groq-proxy-giapha.oaihv96.workers.dev` (API key được giữ phía Worker). Hàm `saveApiKey()` (`L2172–L2176`) còn giữ lại từ phiên bản cũ nhập key trực tiếp.
- **Cơ chế chọn ngữ cảnh thông minh (Lightweight RAG tại client, `L2188–L2233`):**
  - Vì danh sách gia phả có thể lớn, `askGroqAI()` không gửi toàn bộ JSON mà chấm điểm từng thành viên theo câu hỏi `q`:
    1. Chuẩn hóa câu hỏi bằng `boDau(q)`, loại bỏ các từ dừng tiếng Việt phổ biến (`cho`, `hoi`, `ve`, `la`, `ai`, `hoang`, `van`, `thi`, `cu`, `ong`, `ba`...).
    2. Trích cụm tên riêng `specificPhrase`: khớp cả cụm tên được `+100` điểm; khớp từng từ trong họ tên được `+30` điểm; khớp trong các trường phụ (`vợ_chồng`, `ghi_chú`, `ngày_giỗ_âm`) được `+10` điểm; Thủy tổ đời `<= 1` luôn được cộng `+5` điểm.
    3. Lấy **top 25** người điểm cao nhất (`topMatches`), sau đó **mở rộng quan hệ gia đình**: tự động kéo thêm Cha (`cha_id`), Mẹ (`mẹ_id`) và các Con của những người điểm cao vào `relatedIds`.
    4. Cắt tối đa **80 thành viên** (hoặc 45 người đầu nếu không có ai khớp), nén mỗi người thành 1 dòng dạng:
       `ID:...|Tên:...|Đời:...|GT:...|ChaID:...|MẹID:...|VợHoặcChồng:...|Giỗ:...|GhiChú:...`
- **Gọi mô hình & Hiển thị (`L2235–L2259`):**
  - Payload gửi model `"openai/gpt-oss-20b"`, `temperature: 0.1`, `reasoning_effort: "low"`, kèm system prompt yêu cầu AI chỉ trả lời theo dữ liệu cung cấp và không nhầm `VợHoặcChồng` với Cha/Mẹ.
  - Phản hồi của bot được chuyển đổi đơn giản `**text**` -> `<b>text</b>` và nối vào `#chatBox`.

---

## 2. Hệ thống Đề xuất Bổ sung / Sửa thông tin (`L2263–L2326`, `L2481–L2646`)

### 2.1. Điều khiển form & xem trước (`L2264–L2326`)
- `toggleEditMemberSelect()`: bật/tắt `#editMemberDiv` khi người dùng chọn `"Thêm thành viên mới"` hoặc `"Sửa thành viên đã có"`.
- `prefillEditForm()`: tự điền sẵn các trường của thành viên đang chọn vào form (`#fName`, `#fGen`, `#fGender`, `#fBranch`, `#fFather`, `#fMother`, `#fSpouse`, `#fBirth`, `#fDeath`, `#fNote`).
- `generateProposal(downloadFile)`:
  - Tạo JSON đề xuất, hiển thị vào `#proposalPreview`.
  - Nếu `downloadFile === true` thì tải về file `de_xuat_<ten>.json`; ngược lại thì copy vào clipboard để gửi Zalo. *(Lưu ý: hiện tại giao diện HTML ở `L1345–L1347` chỉ đặt nút `#btnSubmitOnline`, không còn đặt nút gọi `generateProposal()`).*

### 2.2. Gửi đề xuất trực tuyến (`submitProposalToGitHub`, `L2589–L2645`)
- Thay thế cho hàm cũ `guiDeXuatTrucTuyen()` gửi Google Apps Script (`SCRIPT_URL` ở `L2482`, đã comment ở `L2490–L2586`).
- Kiểm tra bắt buộc `#fName` (Họ tên thành viên) và `#fSender` (Người gửi).
- Đóng gói `{ mode, memberData, senderInfo }` và gửi `POST` JSON tới `https://giapha-pr-bot.oaihv96.workers.dev`.
- Trong lúc chờ phản hồi, khóa nút `#btnSubmitOnline` (`disabled = true`) để tránh gửi trùng.
- Nếu `result.success` trả về true: báo thành công và in JSON xem trước vào `#proposalPreview`.

---

## 3. PWA — Cài đặt thành ứng dụng trên điện thoại (`L2387–L2480`)

### 3.1. Đăng ký Service Worker (`L2387–L2393`)
- Khi trang `load` xong, đăng ký `./sw.js` qua `navigator.serviceWorker.register('./sw.js')`.

### 3.2. Banner hướng dẫn đa nền tảng (`#pwa-install-banner`, `L2396–L2480`)
- Kiểm tra ứng dụng đã chạy ở chế độ cài sẵn ngoài màn hình chính hay chưa qua `isStandalone` (`display-mode: standalone` hoặc `window.navigator.standalone === true`).
- Nhận diện môi trường bằng `navigator.userAgent`:
  - `isZalo`: nhắc bấm dấu 3 chấm -> *"Mở bằng trình duyệt"*.
  - `isIOSSafari`: hiện icon Chia sẻ SVG của iOS và hướng dẫn chọn *"Thêm vào MH chính"*.
  - `isIOS` (Chrome/Cốc Cốc trên iPhone): nhắc mở bằng Safari.
  - `isCocCoc` (trên Android): nhắc mở bằng Google Chrome.
- **Trên Chrome / Edge / Samsung Internet (Android & Desktop):**
  - Lắng nghe sự kiện `beforeinstallprompt`, giữ lại `e` vào `deferredPrompt` và hiện nút `Cài đặt ngay` (`#pwa-install-btn`).
  - Khi bấm nút, gọi `deferredPrompt.prompt()`.
  - Khi nhận sự kiện `appinstalled`, đổi màu banner sang xanh lá và tự mở lại trang ở tab mới sau `1500ms`.
- Nút `#pwa-close-btn` cho phép người dùng đóng banner hướng dẫn.
