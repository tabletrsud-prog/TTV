/* Service worker TTV IGD
 * - Hanya menyimpan TAMPILAN aplikasi (index.html, ikon, manifest) di HP.
 * - Data pasien TIDAK pernah disimpan di HP: permintaan ke Apps Script (script.google.com)
 *   selalu langsung ke internet.
 * - index.html: ambil versi terbaru dari internet dulu; bila tidak ada sinyal, pakai simpanan.
 * Setiap kali index.html diperbarui di GitHub, cukup naikkan angka VERSI di bawah ini.
 */
const VERSI = "ttv-igd-v2";
const SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./config.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSI).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSI).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;                       // simpan data (POST) -> langsung ke internet
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;        // Apps Script, Google Fonts, dll -> tidak disentuh

  // Halaman utama: internet dulu, simpanan bila offline
  // Halaman utama & config.js (alamat Apps Script): internet dulu, simpanan bila offline
  if (req.mode === "navigate" || url.pathname.endsWith("/") || url.pathname.endsWith("index.html") || url.pathname.endsWith("config.js")) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          const kunci = url.pathname.endsWith("config.js") ? "./config.js" : "./index.html";
          if (res.ok) caches.open(VERSI).then((c) => c.put(kunci, copy));
          return res;
        })
        .catch(() => caches.match(url.pathname.endsWith("config.js") ? "./config.js" : "./index.html")
          .then((r) => r || caches.match("./")))
    );
    return;
  }

  // Ikon & manifest: simpanan dulu
  e.respondWith(caches.match(req).then((r) => r || fetch(req)));
});
