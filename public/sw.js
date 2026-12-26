// Quran App service worker — offline support.
// Strategy: precache app shell + Qaida letter audio; runtime cache-first
// for static assets, stale-while-revalidate for pages and Quran API GETs
// so already-read surahs keep working without internet.
const VERSION = "quran-app-v1";
const SHELL = [
  "/",
  "/qaida",
  "/amma",
  "/quran",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
  "/favicon.png",
  "/og-image.png",
];
const LETTERS = [
  "alif","baa","taa","thaa","jiim","haa-heavy","khaa","daal","thaal","raa",
  "zaay","siin","shiin","saad","daad","taa-heavy","thaa-heavy","ayn","ghayn",
  "faa","qaaf","kaaf","laam","miim","nuun","haa","waaw","yaa","hamzah","laam-alif",
].map((n) => `/audio/letters/${n}.mp3`);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(VERSION).then(async (cache) => {
      // addAll fails wholesale on one 404 — add individually instead.
      await Promise.allSettled([...SHELL, ...LETTERS].map((u) => cache.add(u)));
      await self.skipWaiting();
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const isApi = url.hostname === "api.quran.com" || url.hostname === "api.alquran.cloud";
  const isAudio = url.hostname === "verses.quran.com" || url.pathname.startsWith("/audio/");
  const isStatic = url.origin === self.location.origin &&
    (url.pathname.startsWith("/_next/static/") || /\.(png|ico|json|mp3|css|js|woff2?)$/.test(url.pathname));

  if (isStatic || isAudio) {
    // Cache-first: hashed assets and audio never change.
    event.respondWith(
      caches.match(request).then((hit) =>
        hit || fetch(request).then((res) => {
          if (res.ok || res.type === "opaque") {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(request, copy));
          }
          return res;
        })
      )
    );
    return;
  }

  if (isApi || request.mode === "navigate") {
    // Stale-while-revalidate: instant from cache, refresh in background.
    event.respondWith(
      caches.open(VERSION).then(async (cache) => {
        const hit = await cache.match(request);
        const network = fetch(request)
          .then((res) => {
            if (res.ok) cache.put(request, res.clone());
            return res;
          })
          .catch(() => hit || (request.mode === "navigate" ? cache.match("/") : undefined));
        return hit || network;
      })
    );
  }
});
