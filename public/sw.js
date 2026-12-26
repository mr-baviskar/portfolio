// Portfolio 2.0 service worker — offline fallback + static asset caching.
// API responses are never cached; navigations fall back to /offline.html.
// Bumped to v2: v1 cached the build-baked /portfolio-content.js, which made a
// reload serve an old copy of the owner's data before the live API answered.
const VERSION = "v2";
const STATIC_CACHE = `yb-static-${VERSION}`;
const RUNTIME_CACHE = `yb-runtime-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const PRECACHE = [OFFLINE_URL, "/manifest.webmanifest", "/favicon.svg", "/icons/icon-192.png"];

/**
 * The build-baked content payload must never be cached — the owner edits their
 * portfolio live, and a cached copy would resurrect removed/updated data on the
 * next load. It's always fetched fresh (the server sets no-cache on it).
 */
const isContentPayload = (pathname) =>
  pathname === "/portfolio-content.js" || pathname.endsWith("/portfolio-content.js");


self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => !key.endsWith(VERSION)).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/")) return; // never cache API
  // Fetch the content payload straight from the network — no cache read/write.
  if (isContentPayload(url.pathname)) return;

  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE_URL)));
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        const cacheable =
          response.ok &&
          (url.pathname.startsWith("/assets/") ||
            /\.(?:js|css|woff2?|png|svg|jpe?g|webp|ico|webmanifest)$/.test(url.pathname));
        if (cacheable) {
          const clone = response.clone();
          caches.open(RUNTIME_CACHE).then((cache) => cache.put(request, clone));
        }
        return response;
      });
    }),
  );
});
