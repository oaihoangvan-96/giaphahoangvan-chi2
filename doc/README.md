# Tài liệu Phân tích Mã nguồn `index.html`

Tài liệu này giải thích và phân tích chi tiết toàn bộ mã nguồn của [index.html](../index.html) (2.648 dòng) — ứng dụng web một trang (Single-Page Application + PWA) phục vụ tra cứu, hiển thị cây phả hệ, quản lý lịch giỗ và đề xuất cập nhật dữ liệu cho **Từ Đường Gia Tộc Hoàng Văn · Chi 2**.

---

## 1. Tổng quan kiến trúc

`index.html` được tổ chức theo mô hình **all-in-one** (HTML + CSS + JavaScript nằm chung trong một file, không dùng framework hay thư viện biểu đồ/cây bên ngoài):

| Thành phần | Khoảng dòng | Vai trò chính |
| --- | --- | --- |
| `<head>` & `<style>` | `L1–L1041` | Metadata PWA, CSS biến màu, Cổng Từ Đường 3D, layout chính, SVG cây phả hệ, tooltip, chat AI |
| Màn hình 0 (`#modeScreen`) | `L1045–L1052` | Chọn chế độ vào thẳng (`lite`) hoặc qua nghi thức Cổng Từ Đường (`full`) |
| Màn hình 1 (`#gateScreen`) | `L1055–L1171` | Cổng Từ Đường gỗ lim 3D, hoành phi, câu đối Hán-Việt, dâng hương mở cổng, lời tác bạch |
| Màn hình 2 (`#mainApp`) | `L1174–L1351` | Giao diện ứng dụng chính với 4 tab chức năng |
| `<div id="tooltip">` | `L1353` | Hộp nổi hiển thị thông tin chi tiết thành viên trên cây phả hệ |
| `<script>` 1 (Core Logic) | `L1355–L2394` | Nạp JSON, chuẩn hóa tiếng Việt, thống kê, tra cứu, sổ giỗ, cây SVG, AI chat, đề xuất, đăng ký SW |
| Banner PWA + `<script>` 2 | `L2396–L2480` | Hướng dẫn cài đặt App (PWA) theo từng trình duyệt/thiết bị (Zalo, iOS Safari, Cốc Cốc, Android) |
| `<script>` 3 (Legacy Apps Script) | `L2481–L2587` | `SCRIPT_URL` + `parseIdValue()` (hàm `guiDeXuatTrucTuyen()` đã được comment) |
| `<script>` 4 (GitHub PR Bot) | `L2588–L2646` | `submitProposalToGitHub()` gửi đề xuất thêm/sửa thành viên lên Cloudflare Worker |

---

## 2. Luồng hoạt động tổng thể

```text
Mở index.html
  ├──► initData() tải "./du_lieu_gia_pha.json" ──► processLoadedData(json)
  │       ├──► buildStats() + populateSelectors() + renderQuickSearch()
  │       ├──► buildMemorialRecords() + renderMemorialList()
  │       └──► (nếu tabTree đang active) drawFamilyTree()
  │
  ├──► Service Worker: navigator.serviceWorker.register('./sw.js')
  │
  └──► Màn hình 0 (#modeScreen)
          ├──► Chọn "Bản rút gọn" ──► enterApp('lite') (ẩn hoanhPhiBanner, hiện #mainApp)
          └──► Chọn "Bản đầy đủ" ──► openGateScreen() (#gateScreen)
                                        └──► openGate() ──► enterApp('full') (hiện cả hoanhPhiBanner)
```

---

## 3. Các tích hợp bên ngoài

1. **Dữ liệu tĩnh cục bộ:** `./du_lieu_gia_pha.json`, `./manifest.json`, `./sw.js`, `./logo_hoangtoc.jpg`.
2. **Groq AI Proxy (Cloudflare Worker):** `https://groq-proxy-giapha.oaihv96.workers.dev` (gọi model `openai/gpt-oss-20b` trong `askGroqAI()`).
3. **GitHub PR Bot (Cloudflare Worker):** `https://giapha-pr-bot.oaihv96.workers.dev` (gửi đề xuất thêm/sửa thành viên trong `submitProposalToGitHub()`).
4. **Google Apps Script (đã ngừng dùng/comment):** `SCRIPT_URL` ở dòng `L2482` (phần hàm gửi đã comment ở `L2490–L2586`).

---

## 4. Mục lục tài liệu chi tiết

1. [01 - Giao diện, CSS và Cấu trúc HTML](01-giao-dien-va-css.md)
2. [02 - Luồng dữ liệu, Tra cứu nhanh, Thống kê và Sổ Kỵ Nhật](02-luong-du-lieu-va-tra-cuu.md)
3. [03 - Sơ đồ Cây Phả Hệ SVG & Tương tác Mobile/Desktop](03-so-do-cay-pha-he.md)
4. [04 - Trợ lý AI, Đề xuất Bổ sung và PWA](04-ai-de-xuat-va-pwa.md)
5. [05 - Nhận xét Kỹ thuật & Các điểm cần lưu ý](05-luu-y-ky-thuat.md)
