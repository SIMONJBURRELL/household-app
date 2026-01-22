/* ============================================================
   SERVICE WORKER — STOCKTAKE APP
   ------------------------------------------------------------
   Purpose:
   - Ensure the app shell always loads
   - Allow offline launch
   - Avoid clever runtime caching
   ------------------------------------------------------------
   Philosophy:
   - Cache only what is required to boot
   - Prefer predictability over optimisation
   ============================================================ */

const CACHE_NAME = "stocktake-shell-v7";

/*
  Core assets required to start the app.
  If any of these fail to load, the app cannot run.
*/
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

/* -----------------------------
   Install: cache app shell
   ----------------------------- */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(CORE_ASSETS);
    })
  );


});


/* -----------------------------
   Activate: clean old caches
   ----------------------------- */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      )
    )
  );

  self.clients.claim();
});


/* -----------------------------
   Fetch: cache-first for shell
   ----------------------------- */
self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // Treat root and index.html as the same shell
  if (
    url.origin === location.origin &&
    (url.pathname === "/" || url.pathname === "/index.html")
  ) {
    event.respondWith(
      caches.match("/index.html").then((cached) => {
        return cached || fetch(req);
      })
    );
    return;
  }

  // Explicit shell files
  if (CACHE_NAME.includes(url.pathname)) {
    event.respondWith(
      caches.match(url.pathname).then((cached) => {
        return cached || fetch(req);
      })
    );
  }
});

