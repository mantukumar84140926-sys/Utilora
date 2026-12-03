// Minimal same-origin service worker fallback.
// It deliberately does not cache or modify requests; normal network behavior remains unchanged.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
