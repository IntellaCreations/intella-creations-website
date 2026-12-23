// Shows the job system's phone notifications, and opens the job when one is tapped.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("push", (e) => {
  const { title = "Intella Jobs", body = "", jobId } = e.data?.json() ?? {};
  e.waitUntil(self.registration.showNotification(title, { body, icon: "/assets/jobs-icon-192.png", data: { url: jobId ? `/jobs#job/${jobId}` : "/jobs" } }));
});

self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  const url = new URL(e.notification.data.url, self.location.origin).href;
  e.waitUntil(
    self.clients.matchAll({ type: "window" }).then(async (tabs) => {
      const tab = tabs.find((t) => new URL(t.url).pathname === "/jobs");
      if (!tab) return self.clients.openWindow(url);
      await tab.navigate(url);
      return tab.focus();
    }),
  );
});
