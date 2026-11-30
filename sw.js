const CACHE_NAME = 'gia-pha-v1';
const ASSETS = [
  './',
  './index.html',
  './du_lieu_gia_pha.json',
  './manifest.json',
  './logo_hoangtoc.jpg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  // Giữ kết nối mạng bình thường để luôn tải dữ liệu JSON mới nhất từ GitHub
  event.respondWith(fetch(event.request));
});

// Cài đặt và lưu sẵn các tệp vào bộ nhớ điện thoại
// self.addEventListener('install', (e) => {
//   e.waitUntil(
//     caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
//   );
// });

// // Ưu tiên lấy dữ liệu mới nhất từ mạng, nếu mất mạng thì dùng bản đã lưu
// self.addEventListener('fetch', (e) => {
//   e.respondWith(
//     fetch(e.request).catch(() => caches.match(e.request))
//   );
// });
