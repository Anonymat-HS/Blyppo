/** Pure Web Push helpers: capability checks, key encoding and error mapping (issue #38). */

export interface PushEnv {
  /** HTTPS, or localhost during development */
  secure: boolean
  serviceWorker: boolean
  pushManager: boolean
  notification: boolean
  ios: boolean
  android: boolean
  /** Installed to the home screen (iOS requires this for Web Push) */
  standalone: boolean
  /** Facebook, Instagram, WhatsApp… where Web Push is never available */
  inAppBrowser: boolean
}

export type PushBlockedReason = "in-app" | "browser" | "insecure" | "ios-install"
export type PushPlatform = "ios" | "android" | "desktop"

/** WebViews of social apps: no Web Push there, opening the real browser fixes it. */
const IN_APP_BROWSER = /(FBAN|FBAV|FB_IAB|Instagram|Line\/|WhatsApp|TikTok|Snapchat|Pinterest|Musi|;\s*wv\))/i

export function isInAppBrowser(userAgent: string): boolean {
  return IN_APP_BROWSER.test(userAgent)
}

/** What the current browser can do. Read at call time, never cached. */
export function detectPushEnv(): PushEnv {
  const ua = navigator.userAgent
  const nav = navigator as Navigator & { standalone?: boolean }
  return {
    secure: window.isSecureContext,
    serviceWorker: "serviceWorker" in navigator,
    pushManager: "PushManager" in window,
    notification: "Notification" in window,
    ios:
      /iphone|ipad|ipod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1),
    android: /android/i.test(ua),
    standalone:
      window.matchMedia?.("(display-mode: standalone)").matches === true ||
      nav.standalone === true,
    inAppBrowser: isInAppBrowser(ua),
  }
}

/** Why push cannot work here, or null when the browser is ready. Permission is checked separately. */
export function pushBlockedReason(env: PushEnv): PushBlockedReason | null {
  // Checked first: "open it in Chrome" is the only useful advice inside a social app.
  if (env.inAppBrowser) return "in-app"
  if (!env.notification || !env.serviceWorker || !env.pushManager) return "browser"
  if (!env.secure) return "insecure"
  if (env.ios && !env.standalone) return "ios-install"
  return null
}

/** Android and iOS hide the "allow notifications" setting in different places. */
export function pushPlatform(env: PushEnv): PushPlatform {
  if (env.ios) return "ios"
  return env.android ? "android" : "desktop"
}

export type PushErrorCode =
  | "permission"
  /** The push service (FCM) is unreachable: no Google Play services, data blocked */
  | "push-service"
  | "unsupported"
  | "insecure"
  | "network"
  /** Service worker registration or start failed: private mode, storage blocked */
  | "sw"
  /** The browser is subscribed but the database row could not be written */
  | "save"
  | "unknown"

/** DOMException names from the Push API, mapped to something a screen can explain. */
export function pushErrorCode(error: unknown): PushErrorCode {
  const name = (error as { name?: string } | null)?.name ?? ""
  switch (name) {
    case "NotAllowedError":
      return "permission"
    case "AbortError":
      return "push-service"
    case "NotSupportedError":
      return "unsupported"
    case "SecurityError":
      return "insecure"
    case "NetworkError":
      return "network"
    default:
      return "unknown"
  }
}

interface PermissionApi {
  readonly permission: NotificationPermission
  /** New browsers return a promise, old Chrome / WebView only call the callback. */
  requestPermission: (
    callback?: (permission: NotificationPermission) => void
  ) => Promise<NotificationPermission> | NotificationPermission | void
}

/** A prompt left unanswered would otherwise leave the button spinning forever. */
export const PERMISSION_TIMEOUT_MS = 90_000

/**
 * Notification permission, on every browser generation: promise, callback and
 * already-answered cases. Returns "default" when nothing was decided.
 */
export async function requestNotificationPermission(
  api: PermissionApi = Notification as unknown as PermissionApi,
  timeoutMs: number = PERMISSION_TIMEOUT_MS
): Promise<NotificationPermission> {
  if (api.permission !== "default") return api.permission

  return new Promise<NotificationPermission>((resolve) => {
    let settled = false
    const finish = (permission: NotificationPermission) => {
      if (settled) return
      settled = true
      resolve(permission)
    }
    const timer = setTimeout(() => finish("default"), timeoutMs)
    const done = (permission: NotificationPermission) => {
      clearTimeout(timer)
      finish(permission)
    }
    let result: Promise<NotificationPermission> | NotificationPermission | void
    try {
      result = api.requestPermission(done)
    } catch {
      done("default")
      return
    }
    if (typeof result === "string") {
      done(result)
      return
    }
    const thenable = result as Promise<NotificationPermission> | undefined
    if (thenable && typeof thenable.then === "function") {
      thenable.then(done, () => done("default"))
    }
  })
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
