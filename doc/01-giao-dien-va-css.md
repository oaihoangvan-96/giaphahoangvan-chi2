# 01 - Giao diện, CSS và Cấu trúc HTML

Phân tích phần `<head>` (`L1–L1041`) và phần khung HTML `<body>` (`L1042–L1353`) trong [index.html](../index.html).

---

## 1. Cấu hình `<head>` & Theme (`L1–L38`)

- **PWA Metadata (`L4–L8`):**
  - Khai báo `./manifest.json`, `theme-color` `#7a1212`, `apple-touch-icon` `./logo_hoangtoc.jpg`.
  - Viewport: `width=device-width, initial-scale=1, viewport-fit=cover` để hiển thị tràn viền (notch/safe-area) trên điện thoại.
- **Biến màu chủ đạo `:root` (`L15–L22`):**
  - `--gold: #d4af37`, `--gold-light: #ffe08a`
  - `--red-dark: #5c0a0a`, `--red-main: #8b1a1a`
  - `--paper: #f6eedc`, `--ink: #2c1810`
- **Nền và Font chữ (`L24–L37`):**
  - `body` dùng nền giấy cổ `--paper` kết hợp họa tiết chấm `radial-gradient`.
  - Dùng font hệ thống (`-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, ...`) và bật `-webkit-font-smoothing: antialiased` để hiển thị dấu tiếng Việt rõ nét trên iOS/Android/Windows.
- **Chặn cuộn trang khi chạm SVG (`L11–L13`):**
  - `#treeSvg { touch-action: none; }` ngăn trình duyệt cuộn/zoom cả trang web khi người dùng kéo hoặc chụm 2 ngón trên sơ đồ cây.

---

## 2. Ba màn hình chính (Screen Architecture)

### 2.1. Màn hình 0 — Chọn chế độ (`#modeScreen`, CSS `L40–L59`, HTML `L1045–L1052`)
- Hiển thị mặc định khi tải trang (`display: flex` căn giữa).
- Cung cấp 2 lựa chọn:
  - **Bản rút gọn** (`enterApp('lite')`): vào thẳng `#mainApp`, ẩn banner hoành phi để tra cứu nhanh.
  - **Bản đầy đủ** (`openGateScreen()`): mở `#gateScreen` để trải nghiệm nghi thức mở Cổng Từ Đường.

### 2.2. Màn hình 1 — Cổng Từ Đường 3D (`#gateScreen`, CSS `L62–L890`, HTML `L1055–L1171`)
Đây là phần giao diện công phu nhất của file (~830 dòng CSS), dựng hoàn toàn bằng CSS thuần không dùng ảnh nền:

- **Chế độ toàn màn hình (`L80–L144`):**
  - Class `.gate-fullscreen` dùng `height: 100dvh`, kết hợp biến CSS `--gate-fit` (được JS `fitGateToViewport()` tính toán động) để `transform: scale(var(--gate-fit, 1))` thu phóng toàn bộ cổng vừa khít màn hình điện thoại lẫn PC.
  - Nếu tỷ lệ thu nhỏ xuống dưới `0.62`, JS thêm `.gate-need-scroll` để cho phép cuộn dọc.
  - Nút `#gateFsToggle` (`L1058–L1061`) ở góc trên bên phải cho phép bật/tắt chế độ toàn màn hình.
- **Kiến trúc cổng (`L164–L834`):**
  - **Mái ngói cổ (`.gate-roof-wrap`):** bờ nóc `.gate-roof-ridge`, mái ngói cong với họa tiết sọc `repeating-linear-gradient`.
  - **Hoành phi (`.gate-plaque-vn`):** nền sơn son thếp vàng, chữ Hán `黃 族 祠 堂` và dòng Việt `TỪ ĐƯỜNG GIA TỘC HOÀNG VĂN · CHI 2`.
  - **Hai trụ cổng gỗ lim (`.gate-pillar`):** tạo vân gỗ bằng nhiều lớp `repeating-linear-gradient`, đầu trụ `.pillar-cap`, chân tảng `.pillar-base`, và câu đối khắc chìm `.pillar-couplet` gồm từng đơn vị `.han-unit` (chữ Hán `.han-ch` + phiên âm `.phien-ch` bên dưới):
    - Trụ trái (`L1085–L1094`): *Hoàng tộc lưu phương, quang tổ đức*.
    - Trụ phải (`L1129–L1138`): *Văn tôn kế thế, chấn gia thanh*.
  - **Hai cánh cửa gỗ lim 3D (`.gate-doors`, `.gate-leaf`):**
    - Đặt `perspective: 1100px` trên `.gate-doors` và `transform-style: preserve-3d` trên `.gate-leaf`.
    - Có đinh đồng `.leaf-studs`, thanh giằng `.leaf-batten`, vòng khuyên `.leaf-ring`, ổ khóa đồng phát sáng (`@keyframes lockGlow`), và thiếp đỏ `.gate-incense` (*Dâng hương và Khấn nguyện*).
    - Khi bấm `openGate()`, `.gate-scene` được thêm class `.opened`: cánh trái xoay `rotateY(104deg)`, cánh phải xoay `rotateY(-104deg)` để mở vào trong, đồng thời `.gate-door-ui` mờ dần và `.gate-inner-message` hiện ra.
  - **Lời tác bạch & Nến (`.gate-inner-message`, `L663–L801`, `L1143–L1159`):**
    - Tờ sớ `.message-paper`, 3 ngọn nến `.gate-candle` có animation `@keyframes flameDance`, và nút `.gate-enter-btn` gọi `enterApp('full')`.
- **Responsive (`L837–L890`):**
  - `@media (min-width: 768px)`: mở rộng cổng cho màn hình PC (`max-width: 1200px`, tăng kích thước chữ Hán lên `42px`).
  - `@media (max-height: 700px)` & `@media (max-width: 360px)`: co kích thước chữ và padding cho điện thoại nhỏ.
  - `@media (prefers-reduced-motion: reduce)`: tắt nhấp nháy/giảm thời gian transition.

### 2.3. Màn hình 2 — Ứng dụng chính (`#mainApp`, CSS `L893–L1030`, HTML `L1174–L1351`)
- **Banner Hoành phi & Câu đối (`#hoanhPhiBanner`, `L1175–L1194`):**
  - Chứa khối `#memorialReminder` (mặc định `display: none`) dùng để hiển thị nhắc ngày giỗ sắp tới.
  - Chữ `德 流 光`, tiêu đề và `.couplet-banner` (xếp ngang trên PC, tự xuống 2 dòng trên mobile `@media (max-width: 640px)`).
- **Thanh trạng thái (`.top-bar`, `L1196–L1203`):**
  - `#memberCountLabel` báo số lượng thành viên đã tải.
  - Nút nạp file JSON thủ công (`#jsonUploadInput`) hiện đang được comment (`L1199–L1200`).
  - Nút `🔄 Chọn lại chế độ` gọi `resetMode()`.
- **Hệ thống 4 Tab (`.tabs` & `.tab-panel`, `L1205–L1350`):**
  1. `#tabSearch`: Thống kê theo đời (`#statsTableWrap`), Tra cứu nhanh (`#quickSearchInput`, `#genFilterSelect`, `#quickSearchResults`), và Khung chat Trợ lý AI (`#chatBox`, `#chatInput`).
  2. `#tabTree`: Bộ lọc gốc hiển thị (`#treeRootSelect`), lọc giới tính (`#treeGenderSelect`), vùng sơ đồ `#treeWrap` chứa `.tree-toolbar` và `<svg id="treeSvg">`.
  3. `#tabGio`: Bộ lọc tháng/dịp (`#gioMonthFilter`), ô tìm kiếm (`#gioSearchInput`), danh sách ngày giỗ (`#memorialListWrap`).
  4. `#tabContribute`: Form đề xuất thêm mới hoặc sửa thông tin thành viên (`#reqType`, `#editMemberSelect`, các input `#fName`, `#fGen`, `#fGender`, `#fBranch`, `#fFather`, `#fMother`, `#fSpouse`, `#fBirth`, `#fDeath`, `#fSender`, `#fNote`), nút gửi `#btnSubmitOnline`, và khung xem trước `<pre id="proposalPreview">`.

---

## 3. Hộp thông tin nổi `#tooltip` (`CSS L1007–L1029`, `HTML L1353`)

- Nằm ngoài `#mainApp` (`position: fixed; z-index: 999;`).
- Mặc định ẩn (`opacity: 0; pointer-events: none;`).
- Khi thêm class `.visible` sẽ hiện (`opacity: 1`).
- Khi mở trên thiết bị cảm ứng sẽ thêm class `.pinned` (`pointer-events: auto`) và hiển thị nút đóng `.tooltip-close` (`✕`) để người dùng dễ tắt trên điện thoại.
