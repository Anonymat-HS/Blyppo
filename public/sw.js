// Blyppo service worker.
// Receives Web Push notifications (issue #38). Offline caching for notes (#39)
// will add a fetch handler here.

self.addEventListener("install", () => {
  self.skipWaiting()
})

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim())
})

self.addEventListener("push", (event) => {
  let data
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data ? event.data.text() : "" }
  }

  const title = typeof data.title === "string" && data.title ? data.title : "Blyppo"
  const body = typeof data.body === "string" ? data.body : ""
  const url = typeof data.url === "string" && data.url.startsWith("/") ? data.url : "/"

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: "/android-chrome-192x192.png",
      badge: "/android-chrome-192x192.png",
      data: { url },
    })
  )
})

self.addEventListener("notificationclick", (event) => {
  event.notification.close()
  const path = event.notification.data?.url || "/"
  const target = new URL(path, self.location.origin).href

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true })
      for (const client of windows) {
        if (client.url.startsWith(self.location.origin)) {
          await client.focus()
          if ("navigate" in client) await client.navigate(target)
          return
        }
      }
      await self.clients.openWindow(target)
    })()
  )
})
