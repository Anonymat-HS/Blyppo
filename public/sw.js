// Blyppo service worker.
// Receives Web Push notifications (issue #38) and caches the app shell so notes
// can be read and written without a network (issue #39).
// shortcut: hashed asset names are read out of index.html at install; the cache
// is purged whenever CACHE changes. Bump CACHE on a breaking change only.

const CACHE = "blyppo-shell-v1"

self.addEventListener("install", (event) => {
  self.skipWaiting()
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await cache.addAll(["/", "/index.html"]).catch(() => {})
      const html = await cache.match("/index.html")
      if (!html) return
      const text = await html.text()
      const assets = [...text.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(
        (match) => match[1]
      )
      if (assets.length) await cache.addAll(assets).catch(() => {})
    })()
  )
})

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys()
      await Promise.all(
        names.filter((name) => name !== CACHE).map((name) => caches.delete(name))
      )
      await self.clients.claim()
    })()
  )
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

self.addEventListener("fetch", (event) => {
  const { request } = event
  if (request.method !== "GET") return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname === "/sw.js") return

  if (request.mode === "navigate") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE)
        try {
          const fresh = await fetch(request)
          if (fresh.ok) cache.put("/index.html", fresh.clone())
          return fresh
        } catch {
          const cached = await cache.match("/index.html")
          return cached || Response.error()
        }
      })()
    )
    return
  }

  const isAsset =
    url.pathname.startsWith("/assets/") ||
    /\.(js|css|woff2?|png|svg|ico|webp|json)$/.test(url.pathname)
  if (isAsset) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(CACHE)
        const hit = await cache.match(request)
        if (hit) return hit
        try {
          const fresh = await fetch(request)
          if (fresh.ok) cache.put(request, fresh.clone())
          return fresh
        } catch {
          return Response.error()
        }
      })()
    )
  }
})
