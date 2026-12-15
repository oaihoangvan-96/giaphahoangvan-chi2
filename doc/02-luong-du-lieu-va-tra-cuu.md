# 02 - Luồng dữ liệu, Tra cứu nhanh, Thống kê và Sổ Kỵ Nhật

Phân tích các hàm xử lý dữ liệu cốt lõi và 2 tab tra cứu/lịch giỗ trong `<script>` 1 (`L1355–L1771`, `L2328–L2386`) của [index.html](../index.html).

---

## 1. Biến toàn cục & Hàm tiện ích (`L1355–L1378`)

- **Biến trạng thái dữ liệu (`L1356–L1359`):**
  - `rawData`: lưu nguyên bản JSON đọc từ `du_lieu_gia_pha.json`.
  - `membersList`: mảng các đối tượng thành viên.
  - `memorialRecords`: mảng bản ghi ngày giỗ tổng hợp từ lịch giỗ tổ và danh sách thành viên.
  - `appMode`: `"lite"` hoặc `"full"`.

- **`boDau(str)` (`L1361–L1366`):**
  - Chuẩn hóa chuỗi về chữ thường, cắt khoảng trắng, chuyển `đ` -> `d`, dùng `.normalize("NFD").replace(/[̀-ͯ]/g, "")` để bỏ dấu tiếng Việt.
  - Dùng làm nền tảng cho cả **tìm kiếm không dấu** lẫn **đọc key linh hoạt** trong JSON.

- **`getVal(obj, ...keys)` (`L1368–L1378`):**
  - Nhận vào một object và danh sách tên key ứng viên (ví dụ `getVal(m, "họ_tên", "ho_ten")`).
  - Tìm theo key chính xác trước, nếu không thấy sẽ đối chiếu qua bản đồ key đã bỏ dấu (`normMap[boDau(k)]`).
  - Bỏ qua giá trị `undefined`, `null`, hoặc chuỗi rỗng. Nhờ vậy app chịu lỗi tốt ngay cả khi dữ liệu JSON có sự khác biệt giữa key có dấu và không dấu.

---

## 2. Điều hướng màn hình & Cổng Từ Đường (`L1380–L1531`)

- **`openGateScreen()` (`L1380–L1384`):** ẩn `#modeScreen`, bật `#gateScreen` (`display: flex`) và gọi `restoreGateFullscreen()`.
- **Quản lý toàn màn hình cổng (`gateIsFullscreen`, `fitGateToViewport`, `applyGateFullscreen`, `toggleGateFullscreen`, `restoreGateFullscreen`, `L1387–L1482`):**
  - Lưu trạng thái vào `localStorage` với key `"GATE_FULLSCREEN"` (mặc định bật `on = true` ở lần đầu).
  - Đo `scene.scrollHeight` và `screen.clientHeight` để tính hệ số scale `--gate-fit` (giới hạn tối đa `1.2`, tối thiểu `0.62`), tự cập nhật lại khi `resize`, `orientationchange`, `fullscreenchange`.
  - Khi người dùng bấm nút `#gateFsToggle`, thử gọi `screenEl.requestFullscreen({ navigationUI: "hide" })` nếu trình duyệt hỗ trợ.
- **`openGate()` (`L1485–L1503`):** thêm class `.opened` vào `#gateScene` để kích hoạt animation mở 2 cánh cửa, đo lại chiều cao fullscreen sau `480ms` và `1900ms`, và cuộn tới `#gateInnerMessage` nếu không ở chế độ fullscreen.
- **`enterApp(mode)` & `resetMode()` (`L1505–L1522`):**
  - Thoát Fullscreen API nếu đang bật, chuyển sang `#mainApp`.
  - Ẩn `#hoanhPhiBanner` nếu `mode === "lite"`.
  - Gọi `drawFamilyTree()` nếu `membersList` đã có dữ liệu.
- **`switchTab(tabId, btn)` (`L1524–L1531`):**
  - Gọi `hideTreeTooltip()` để không bị sót tooltip khi chuyển tab.
  - Chuyển class `.active` cho panel & nút tab; nếu chuyển sang `tabTree` thì gọi `drawFamilyTree()`.

---

## 3. Tải và xử lý dữ liệu JSON (`L1533–L1587`)

- **`initData()` (`L1574–L1587`):**
  - Gọi `fetch("./du_lieu_gia_pha.json")`.
  - Nếu lỗi (ví dụ mở file `index.html` trực tiếp qua giao thức `file://` bị trình duyệt chặn CORS), hiển thị thông báo hướng dẫn ở `#memberCountLabel`.
- **`processLoadedData(data)` (`L1533–L1556`):**
  - Nếu `data` là mảng thì gán thẳng vào `membersList`; nếu là object thì lấy qua `getVal(rawData, "thanh_vien", "thành_viên", "members", "data", "danh_sach") || []`.
  - Cập nhật nhãn số lượng thành viên (`#memberCountLabel`).
  - Lần lượt gọi: `buildStats()`, `populateSelectors()`, reset `#genFilterSelect`, `renderQuickSearch()`, `buildMemorialRecords()`, `renderMemorialList()`.
  - Nếu `#tabTree` đang mở, gọi `drawFamilyTree()`.
  - *(Lưu ý: lời gọi `checkUpcomingMemorials()` ở `L1552` đang bị comment).*
- **`handleManualJsonUpload(event)` (`L1558–L1572`):**
  - Dùng `FileReader` đọc file `.json` thủ công, parse JSON và gọi `processLoadedData()`.

---

## 4. Thống kê theo Đời & Nạp các Dropdown (`L1589–L1661`)

- **`buildStats()` (`L1589–L1616`):**
  - Gom nhóm thành viên theo `đời_thứ`, đếm `tong`, `nam`, `nu`, lưu danh sách tên.
  - Sắp xếp tăng dần theo số đời (`Number(a.doi) - Number(b.doi)`).
  - Sinh bảng HTML vào `#statsTableWrap` và đồng thời đổ các `<option>` vào `#genFilterSelect`.
- **`toggleStats()` (`L1618–L1629`):** ẩn/hiện `#statsTableWrap` khi bấm `#btnToggleStats`.
- **`populateSelectors()` (`L1633–L1661`):**
  - Đổ danh sách thành viên (dạng `Đời X - Họ tên (ID: Y)`) vào 4 thẻ `<select>`:
    - `#treeRootSelect` (chọn gốc cây gia phả)
    - `#editMemberSelect` (chọn người cần sửa thông tin)
    - `#fFather` (lọc người có giới tính Nam hoặc chưa rõ)
    - `#fMother` (lọc người có giới tính Nữ hoặc chưa rõ)

---

## 5. Tra cứu thành viên nhanh (`renderQuickSearch`, `L1663–L1711`)

- Lấy từ khóa `#quickSearchInput` (chuẩn hóa qua `boDau`) và bộ lọc đời `#genFilterSelect`.
- **Tối ưu hiển thị ban đầu:** nếu cả từ khóa đều trống và chưa chọn đời thì ẩn hoàn toàn `#quickSearchResults` (`display: none`).
- **Cách lọc:** khớp đúng `đời_thứ` (nếu có chọn) và kiểm tra `boDau(JSON.stringify(m)).includes(kw)` — tức tìm trên **tất cả trường** của bản ghi thành viên (tên, vợ/chồng, ghi chú, ngày giỗ, năm sinh...).
- Giới hạn hiển thị tối đa **150 kết quả đầu tiên** (`filtered.slice(0, 150)`) trong bảng HTML, tra tên Cha qua `idMap[cha_id]`.

---

## 6. Sổ Kỵ Nhật & Nhắc ngày giỗ (`L1713–L1771`, `L2328–L2384`)

- **`buildMemorialRecords()` (`L1713–L1752`):**
  - Nguồn 1: đọc mảng `lich_gio_to` trong `rawData` (nếu có), ghi nhận tên nhân vật đã xuất hiện vào `Set` `seen` (dưới dạng không dấu).
  - Nguồn 2: duyệt `membersList`, những ai có `ngày_giỗ_âm` mà tên chưa xuất hiện trong `seen` sẽ được thêm vào nhóm `"Theo phả hệ thành viên"`.
  - Đổ danh sách các nhóm tháng/dịp duy nhất vào `#gioMonthFilter`.
- **`renderMemorialList()` (`L1754–L1771`):**
  - Lọc theo `#gioMonthFilter` và từ khóa không dấu `#gioSearchInput` (trên ngày, nhân vật, thứ bậc, ghi chú), render thành các thẻ card vào `#memorialListWrap`.
- **`checkUpcomingMemorials()` (`L2329–L2384` — đang bị comment gọi ở `L1552`):**
  - Dùng regex `/(\d{1,2})\s*[\/\-\.]\s*(\d{1,2})/` tách ngày/tháng từ `ngày_giỗ_âm`.
  - So sánh trực tiếp với ngày/tháng dương lịch hiện tại (`Hôm nay`, `Ngày mai`, `2 ngày nữa`) và hiển thị vào `#memorialReminder` nếu có kết quả.
