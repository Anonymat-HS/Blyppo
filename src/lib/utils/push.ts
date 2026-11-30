/** Pure Web Push helpers: capability checks and key encoding (issue #38). */

export interface PushEnv {
  /** HTTPS, or localhost during development */
  secure: boolean
  serviceWorker: boolean
  pushManager: boolean
  notification: boolean
  ios: boolean
  /** Installed to the home screen (iOS requires this for Web Push) */
  standalone: boolean
}

export type PushBlockedReason = "browser" | "insecure" | "ios-install"

/** What the current browser can do. Read at call time, never cached. */
export function detectPushEnv(): PushEnv {
  const nav = navigator as Navigator & { standalone?: boolean }
  return {
    secure: window.isSecureContext,
    serviceWorker: "serviceWorker" in navigator,
    pushManager: "PushManager" in window,
    notification: "Notification" in window,
    ios:
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    standalone:
      window.matchMedia?.("(display-mode: standalone)").matches === true ||
      nav.standalone === true,
  }
}

/** Why push cannot work here, or null when the browser is ready. Permission is checked separately. */
export function pushBlockedReason(env: PushEnv): PushBlockedReason | null {
  if (!env.notification || !env.serviceWorker || !env.pushManager) return "browser"
  if (!env.secure) return "insecure"
  if (env.ios && !env.standalone) return "ios-install"
  return null
}

/** VAPID keys travel as base64url; the Push API wants bytes. */
export function base64UrlToBytes(value: string): Uint8Array {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/")
  const raw = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4))
  return Uint8Array.from(raw, (char) => char.charCodeAt(0))
}

/** The Push API gives ArrayBuffers; the database stores base64url strings. */
export function bytesToBase64Url(value: ArrayBuffer): string {
  const bytes = new Uint8Array(value)
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}
