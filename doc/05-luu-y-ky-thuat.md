# 05 - Nhận xét Kỹ thuật & Các điểm cần lưu ý

Tổng hợp các chi tiết kỹ thuật đáng chú ý phát hiện được khi rà soát toàn bộ [index.html](../index.html).

---

## 1. Bảo mật & Escape HTML (XSS)

- Hàm `escapeHtml()` (`L2118–L2120`) đã được sử dụng cẩn thận trong `showTreeTooltip()` và `renderTreeSvg()`.
- Tuy nhiên, một số chỗ khác đang chèn trực tiếp chuỗi từ dữ liệu người dùng hoặc dữ liệu JSON vào `innerHTML` **chưa qua `escapeHtml()`**:
  - `askGroqAI()` (`L2184`, `L2255`): `chatBox.innerHTML += \`<div class="msg msg-user">${q}</div>\`` (chèn trực tiếp câu hỏi `q` người dùng nhập và phản hồi `reply` từ API).
  - `renderQuickSearch()` (`L1697–L1705`), `buildStats()` (`L1608`), `renderMemorialList()` (`L1763–L1769`), `checkUpcomingMemorials()` (`L2372`): ghép trực tiếp các trường từ JSON vào `innerHTML`.
  - `initData()` (`L1585`): chèn `err.message` vào `innerHTML`.
- **Khuyến nghị:** nếu dữ liệu JSON hoặc đầu vào chat có ký tự `<`, `>` (hoặc dữ liệu từ nguồn không tin cậy), nên bọc qua `escapeHtml()` trước khi gán `innerHTML` (hoặc dùng `textContent`).

---

## 2. Một số đoạn code chưa đồng bộ / còn sót từ bản cũ

1. **Lỗi cú pháp nhỏ trong CSS comment (`L902–L906`):**
   - Có dấu chấm thừa trước comment: `./*cau-doi { ... }*/`. Trình duyệt bỏ qua selector không hợp lệ này, nhưng nên bỏ dấu `.` thừa khi dọn CSS.
2. **Giá trị `clamp()` bị ngược cận trong `.couplet-line` (`L926`):**
   - `font-size: clamp(13.5px, 3.8vw, 11px);` có giá trị `min` (`13.5px`) lớn hơn `max` (`11px`). Theo đặc tả CSS, `clamp(min, val, max)` luôn ưu tiên `min` khi `min > max`, nên cỡ chữ thực tế bị cố định ở `13.5px` thay vì co giãn.
3. **Tính năng nhắc giỗ `checkUpcomingMemorials()` (`L1552`, `L2329–L2384`):**
   - Lời gọi hàm ở `L1552` đang bị comment (`// checkUpcomingMemorials();`).
   - Ngoài ra, logic hiện tại so sánh trực tiếp `gioDay`/`gioMonth` (Âm lịch) với `today.getDate()`/`today.getMonth() + 1` (Dương lịch), chưa qua bước quy đổi Âm–Dương.
4. **Code cũ còn giữ lại nhưng không còn nút gọi trên UI:**
   - `saveApiKey()` (`L2172`) tham chiếu `#groqApiKey` nhưng không có thẻ `<input id="groqApiKey">` trong HTML (do đã chuyển sang gọi Worker proxy).
   - `handleManualJsonUpload()` (`L1558`) gắn với `#jsonUploadInput` đang bị comment ở `L1199–L1200`.
   - `generateProposal()` (`L2286`) không còn nút bấm trong `#tabContribute` (nhưng chuỗi thông báo lỗi ở `L2640` vẫn nhắc tới *"nút Tải file JSON hoặc Copy gửi Zalo"*).
   - Khối `<script>` 3 (`L2481–L2587`) vẫn giữ `SCRIPT_URL` và hàm `parseIdValue()` cùng `guiDeXuatTrucTuyen()` đã comment.
5. **Biến `isDragging` (`L1776`, `L2146–L2161`):**
   - Trên PC, nếu người dùng kéo giữ chuột trên vùng cây rồi thả chuột ra ngoài cửa sổ trình duyệt, `window.addEventListener("mouseup", ...)` vẫn bắt được trong hầu hết trường hợp, nhưng nếu chuột rời iframe/cửa sổ bị mất focus có thể bổ sung thêm `blur` để reset `isDragging = false`.
6. **Gọi `drawFamilyTree()` khi chưa mở tab Cây (`L1516`):**
   - Trong `enterApp(mode)` có gọi `drawFamilyTree()` ngay cả khi tab mặc định đang là `tabSearch` (lúc này `#tabTree` đang `display: none`). Dù SVG vẫn vẽ được trong DOM ẩn, việc tính `getBoundingClientRect()` (nếu có dùng về sau) sẽ trả về `0` khi tab ẩn; hiện tại `renderTreeSvg()` chỉ dùng tọa độ hằng số nên vẫn chạy bình thường, và khi người dùng bấm sang `tabTree` thì `switchTab()` gọi lại `drawFamilyTree()` một lần nữa.

---

## 3. Điểm mạnh của kiến trúc hiện tại

- **Không phụ thuộc thư viện nặng bên ngoài:** tải nhanh trên mạng di động yếu, dễ deploy tĩnh (GitHub Pages).
- **Tìm kiếm & đọc dữ liệu chịu lỗi tốt:** cặp hàm `boDau()` + `getVal()` xử lý mượt cả JSON có dấu lẫn không dấu.
- **Trải nghiệm cây gia phả tối ưu cho cả PC và Mobile:** hỗ trợ `collapsedState` giữ trạng thái đóng/mở nhánh, kéo 1 ngón, chụm/mở 2 ngón đúng tâm, và `#tooltip` có nút đóng + tự ẩn khi thao tác ngoài trên màn hình cảm ứng.
- **PWA hoàn chỉnh:** hỗ trợ cài đặt cả trên Android, iOS Safari và hướng dẫn thoát WebView Zalo/Cốc Cốc.
