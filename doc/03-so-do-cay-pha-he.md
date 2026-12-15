# 03 - Sơ đồ Cây Phả Hệ SVG & Tương tác Mobile/Desktop

Phân tích toàn bộ hệ thống vẽ cây phả hệ SVG nội bộ (`L1773–L2169`) trong [index.html](../index.html). Hệ thống tự dựng cây và vẽ SVG trực tiếp mà không phụ thuộc thư viện ngoài (như D3.js).

---

## 1. Biến trạng thái cây (`L1774–L1779`)

- `treeRootNode`: nút gốc của cây sau khi dựng và lọc.
- `panX = 60`, `panY = 320`, `scale = 0.85`: tọa độ tịnh tiến và tỷ lệ thu phóng của `<g id="treeViewport">`.
- `isDragging`, `startDragX`, `startDragY`: trạng thái kéo chuột trên PC.
- `collapsedState`: object `{ [id]: boolean }` lưu trạng thái đóng/mở nhánh theo từng `id` thành viên để giữ nguyên khi vẽ lại.
- `activeTooltipNodeId`: lưu `id` thành viên đang mở `#tooltip`.
- `lastTouchTime`: mốc thời gian chạm gần nhất (dùng để phân biệt chạm cảm ứng với hover chuột).

---

## 2. Dựng dữ liệu cây (`buildTreeData`, `L1830–L1873`)

1. Đọc gốc được chọn từ `#treeRootSelect` và bộ lọc giới tính từ `#treeGenderSelect` (`all`, `nam`, `nu`).
2. Chuyển từng phần tử trong `membersList` thành node chuẩn hóa (`id`, `name`, `doi`, `gt`, `spouse`, `birth`, `death`, `note`, `cha_id`, `me_id`, `children: []`, `collapsed`).
3. **Nối quan hệ Cha/Mẹ -> Con (`L1855–L1859`):**
   - Ưu tiên nối vào `cha_id` nếu tồn tại trong `nodes`; nếu không có thì nối vào `me_id`.
   - Nếu không có cha/mẹ (hoặc `pid === n.id`) thì đưa vào danh sách `roots`.
4. **Chọn gốc cây (`L1861–L1862`):**
   - Nếu người dùng chọn `rootId` cụ thể thì lấy `nodes[rootId]`.
   - Nếu không: có 1 root thì lấy `roots[0]`; nếu nhiều root thì tạo một nút ảo `id: "ROOT"` (`"Phả Hệ Hoàng Văn - Chi 2"`) làm gốc chung.
5. **Lọc theo giới tính (`filterNode`, `L1864–L1872`):**
   - Nếu `genderFilter !== "all"`, đệ quy giữ lại node khi node đó là `"ROOT"`, khớp giới tính, **hoặc có ít nhất 1 hậu duệ khớp bộ lọc** (để không làm đứt đường nối tới đời sau).

---

## 3. Auto-collapse & Khởi tạo vẽ (`drawFamilyTree`, `L1875–L1899`)

- Gọi `hideTreeTooltip()` và `buildTreeData()`.
- Đếm tổng số node trong cây (`countNodes`).
- Nếu cây lớn hơn **40 node** (`count > 40`):
  - Hàm `collapseDeep(n, d)` tự động thu gọn các nhánh có độ sâu `d >= 3` và có con, **chỉ khi** `collapsedState[n.id] === undefined` (tức người dùng chưa từng bấm đóng/mở node đó trước đây).
- Cuối cùng gọi `renderTreeSvg()`.

---

## 4. Thuật toán bố trí tọa độ & Render SVG (`renderTreeSvg`, `L1902–L1993`)

### 4.1. Thuật toán layout cây nằm ngang (Trái -> Phải) (`L1906–L1929`)
- Hằng số kích thước thẻ: `boxW = 220`, `boxH = 54`, `gapY = 16`, `gapX = 65`.
- Hàm đệ quy `layout(node, depth)`:
  - Tọa độ ngang phụ thuộc trực tiếp vào đời/độ sâu: `node._x = depth * (boxW + gapX)`.
  - Các con hiển thị là `(!node.collapsed && node.children) ? node.children : []`.
  - Nếu là node lá (hoặc đang bị thu gọn): `node._y = leafIndex * (boxH + gapY)`, tăng `leafIndex++`.
  - Nếu có con hiển thị: layout các con trước, sau đó đặt `node._y = (firstY + lastY) / 2` (căn giữa theo chiều dọc so với con đầu và con cuối) và đẩy từng cạnh nối vào `allLinks`.

### 4.2. Sinh chuỗi HTML/SVG (`L1931–L1959`)
- Bọc tất cả trong `<g id="treeViewport" transform="translate(panX,panY) scale(scale)">`.
- **Đường nối (`allLinks`):** dùng đường cong Bezier bậc 3 `<path class="link-path" d="M sx sy C mx sy, mx ty, tx ty" />` với `mx = (sx + tx) / 2`.
- **Thẻ thành viên (`allNodes`):** tạo `<g class="node-card ...">`:
  - Màu sắc theo class `.node-nam` (xanh), `.node-nu` (hồng), `.node-other` (vàng).
  - Cắt ngắn tên nếu dài hơn 22 ký tự; hiển thị `Đời X • Vợ/Chồng` ở dòng phụ; hiển thị badge `+N` ở góc phải nếu nhánh đang thu gọn.
- Gán `svg.innerHTML = svgHtml;`.

---

## 5. Quản lý Tooltip & Tương tác Chuột / Cảm ứng

### 5.1. `showTreeTooltip()` & `hideTreeTooltip()` (`L1781–L1828`)
- `showTreeTooltip(n, clientX, clientY, pinned)`:
  - Tạo nội dung gồm Tên, Đời thứ, Vợ/Chồng, Năm sinh, Ngày giỗ, Ghi chú (đều đi qua `escapeHtml()`).
  - Khi `pinned === true` (mở bằng chạm trên điện thoại), gắn thêm nút `<button class="tooltip-close">✕</button>` và bật class `.pinned` (`pointer-events: auto`).
  - Tính `left` và `top` rồi kẹp trong biên `window.innerWidth` / `window.innerHeight` (chừa lề `pad = 12px`) để không bị tràn khỏi màn hình nhỏ.
- `hideTreeTooltip()`: gỡ `.visible` / `.pinned`, xóa `activeTooltipNodeId`.

### 5.2. Gắn sự kiện lên từng `.node-card` (`L1961–L1992`)
- **`click`:**
  - Phân biệt thao tác cảm ứng (`isTouch`) dựa vào `Date.now() - lastTouchTime < 800` hoặc `e.pointerType !== "mouse"`.
  - Nếu node có con: đảo `n.collapsed`, lưu vào `collapsedState[n.id]`, gọi `renderTreeSvg()`; nếu là cảm ứng và không phải vừa bấm lại chính node đang ghim thì mở tooltip ở chế độ `pinned`.
  - Nếu node lá trên cảm ứng: chạm lần 1 mở tooltip, chạm lại chính node đó sẽ đóng tooltip.
- **`pointerenter` / `pointerleave`:**
  - Chỉ xử lý khi `e.pointerType === "mouse"` và không vừa xảy ra `touchstart` (tránh hover giả lập trên mobile).
  - Khi chuột rời thẻ (`pointerleave`), chỉ ẩn nếu tooltip không đang ở trạng thái `.pinned`.

### 5.3. Kéo thả, Zoom và Đóng tooltip toàn cục (`L1995–L2169`)
- **Nút toolbar (`L2122–L2144`):**
  - `treeExpandAll()`: mở toàn bộ node và lưu `collapsedState[id] = false`.
  - `treeCollapse()`: thu gọn các node từ `d >= 2`.
  - `treeResetZoom()`: đưa về `panX = 50, panY = 320, scale = 0.85`.
  - `zoomTree(delta)`: giới hạn `scale` trong `[0.15, 2.5]` và cập nhật `transform` trực tiếp không cần render lại toàn SVG.
- **Chuột trên `#treeWrap` (`L2146–L2169`):**
  - `mousedown` (bỏ qua `.node-card` và `.tree-toolbar`), `mousemove`, `mouseup` để kéo sơ đồ.
  - `wheel` (với `{ passive: false }`) để thu phóng `scale * 1.1` hoặc `scale * 0.9`.
  - Cả `mousedown` và `wheel` đều gọi `hideTreeTooltip()`.
- **Cảm ứng trên `#treeSvg` & `document` (`L2007–L2116`):**
  - `touchstart` 1 ngón: chuẩn bị kéo; nếu chạm ngoài `.node-card` thì ẩn tooltip.
  - `touchstart` 2 ngón: lưu khoảng cách ban đầu `initialPinchDist` và `initialScale`, ẩn tooltip.
  - `touchmove` 1 ngón: nếu kéo lệch quá `6px` thì ẩn tooltip; cập nhật `panX`, `panY`.
  - `touchmove` 2 ngón: tính tỷ lệ `newScale` và điều chỉnh `panX`, `panY` sao cho thu phóng đúng quanh tâm điểm giữa 2 ngón tay (`center`).
  - `touchend`: xử lý chuyển tiếp mượt khi nhấc 1 trong 2 ngón tay ra.
  - `document` `touchstart` (capture) + `click` + `window` `resize`: tự động gọi `hideTreeTooltip()` khi chạm ra ngoài `.node-card` và `#tooltip`, hoặc khi xoay/đổi kích thước màn hình.
