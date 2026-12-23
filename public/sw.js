// Utilora service worker: lifecycle plus opt-in Web Push notifications.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { title: "Utilora", body: event.data ? event.data.text() : "A useful update is ready." };
  }
  const title = typeof payload.title === "string" ? payload.title : "Utilora";
  const options = {
    body: typeof payload.body === "string" ? payload.body : "Discover a useful free tool on Utilora.",
    icon: "/icon.svg",
    badge: "/icon.svg",
    tag: typeof payload.tag === "string" ? payload.tag : "utilora-daily",
    renotify: false,
    data: { url: typeof payload.url === "string" ? payload.url : "/#tools" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/#tools", self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if ("focus" in client) {
        await client.focus();
        if ("navigate" in client) await client.navigate(target);
        return;
      }
    }
    await self.clients.openWindow(target);
  })());
});
