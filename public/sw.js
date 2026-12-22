// Service worker Belajar Psikologi: app shell + aset ber-hash di-precache saat
// install (ditemukan dari index.html), jadi offline tetap jalan setelah
// kunjungan pertama. Panggilan API AI pengguna tidak pernah di-cache (beda origin,
// butuh internet, dan key tidak boleh tersimpan di cache).
const CACHE = "belajar-psikologi-2026.12.22-r4";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png"];

// Daftar aset JS/CSS hasil build (termasuk chunk layar lazy) disuntik
// plugin Vite saat build menggantikan penanda di bawah, supaya semua
// layar tetap jalan offline setelah kunjungan pertama. File lagu
// TIDAK di-precache: ia dimuat lazy saat musik menyala, lalu masuk
// runtime cache.
const BUILD_ASSETS = /*__BUILD_ASSETS__*/ [];

async function precache(cache) {
  await cache.addAll(SHELL);
  try {
    if (BUILD_ASSETS.length) {
      await cache.addAll(BUILD_ASSETS);
    } else {
      // Cadangan bila penanda belum tersuntik: temukan dari index.html.
      const html = await (await fetch("./index.html")).text();
      const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
        .map((m) => m[1])
        .filter((u) => /\.(js|css)$/.test(u));
      if (assets.length) await cache.addAll(assets);
    }
  } catch {
    // Gagal menemukan aset: shell tetap ter-cache, runtime cache menyusul.
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then(precache).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // /api/saka (AI bawaan) tidak pernah di-cache: status dan jawabannya
  // harus selalu segar dari server.
  if (event.request.method !== "GET" || url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(event.request, { ignoreVary: true, ignoreSearch: true });
        if (cached) return cached;
        if (event.request.mode === "navigate") return caches.match("./index.html", { ignoreVary: true });
        throw new Error("offline");
      })
  );
});
