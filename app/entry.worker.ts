/// <reference lib="WebWorker" />

export type {};
declare let self: ServiceWorkerGlobalScope;

const PRODUCT_VERSION = process.env.PRODUCT_VERSION;

const ASSETS_CACHE = `assets-${PRODUCT_VERSION}`;
const LOADER_CACHE = `loader-cache-${PRODUCT_VERSION}`;
const DOCUMENT_CACHE = `document-cache-${PRODUCT_VERSION}`;
const CURRENT_CACHES = [ASSETS_CACHE, LOADER_CACHE, DOCUMENT_CACHE];

const ASSET_PATHS = ["/assets/", "/fonts/", "/favicon.ico"];

self.addEventListener("install", (event: ExtendableEvent) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event: ExtendableEvent) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => !CURRENT_CACHES.includes(name))
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

const cacheFirst = async (request: Request, cacheName: string) => {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request, {
    ignoreSearch: true,
    ignoreVary: true,
  });
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
};

const networkFirst = async (request: Request, cacheName: string) => {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw error;
  }
};

self.addEventListener("fetch", (event: FetchEvent) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (ASSET_PATHS.some((path) => url.pathname.startsWith(path))) {
    event.respondWith(cacheFirst(request, ASSETS_CACHE));
  } else if (url.pathname.endsWith(".data")) {
    event.respondWith(networkFirst(request, LOADER_CACHE));
  } else if (request.mode === "navigate") {
    event.respondWith(networkFirst(request, DOCUMENT_CACHE));
  }
});
