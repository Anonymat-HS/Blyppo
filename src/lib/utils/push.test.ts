import { describe, expect, it, vi } from "vitest"
import {
  base64UrlToBytes,
  bytesToBase64Url,
  isInAppBrowser,
  pushBlockedReason,
  pushErrorCode,
  pushPlatform,
  requestNotificationPermission,
  type PushEnv,
} from "./push"
import { VAPID_PUBLIC_KEY } from "../pushVapid"

const ready: PushEnv = {
  secure: true,
  serviceWorker: true,
  pushManager: true,
  notification: true,
  ios: false,
  android: false,
  standalone: false,
  inAppBrowser: false,
}

const FACEBOOK_UA =
  "Mozilla/5.0 (Linux; Android 8.1.0; SM-J710F) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/77.0.3865.116 Mobile Safari/537.36 [FBAN/FB4A;FBAV/300.0.0.0]"
const WHATSAPP_UA =
  "Mozilla/5.0 (Linux; Android 8.1.0; SM-J710F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/77.0.3865.116 Mobile Safari/537.36 WhatsApp/2.21.1"
const ANDROID_CHROME_UA =
  "Mozilla/5.0 (Linux; Android 8.1.0; SM-J710F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"

describe("pushBlockedReason", () => {
  it("accepts a secure browser with the Push API", () => {
    expect(pushBlockedReason(ready)).toBeNull()
  })

  it("rejects a browser without the Push API", () => {
    expect(pushBlockedReason({ ...ready, pushManager: false })).toBe("browser")
    expect(pushBlockedReason({ ...ready, serviceWorker: false })).toBe("browser")
    expect(pushBlockedReason({ ...ready, notification: false })).toBe("browser")
  })

  it("rejects a page that is not secure", () => {
    expect(pushBlockedReason({ ...ready, secure: false })).toBe("insecure")
  })

  it("requires the installed app on iOS", () => {
    expect(pushBlockedReason({ ...ready, ios: true })).toBe("ios-install")
    expect(pushBlockedReason({ ...ready, ios: true, standalone: true })).toBeNull()
  })

  it("names the in-app browser first, because 'open Chrome' is the fix", () => {
    expect(pushBlockedReason({ ...ready, inAppBrowser: true })).toBe("in-app")
    expect(pushBlockedReason({ ...ready, inAppBrowser: true, pushManager: false })).toBe("in-app")
  })
})

describe("isInAppBrowser", () => {
  it("spots the social app WebViews that never support push", () => {
    expect(isInAppBrowser(FACEBOOK_UA)).toBe(true)
    expect(isInAppBrowser(WHATSAPP_UA)).toBe(true)
    expect(isInAppBrowser("Mozilla/5.0 (Linux; Android 9; ; wv) Chrome/90 Mobile Safari/537.36")).toBe(true)
    expect(isInAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 16_0) Instagram 250.0")).toBe(true)
  })

  it("leaves real browsers alone", () => {
    expect(isInAppBrowser(ANDROID_CHROME_UA)).toBe(false)
    expect(isInAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) Version/16.0 Mobile/15E148 Safari/604.1")).toBe(false)
  })
})

describe("pushPlatform", () => {
  it("tells the screen where the allow setting lives", () => {
    expect(pushPlatform({ ...ready, ios: true })).toBe("ios")
    expect(pushPlatform({ ...ready, android: true })).toBe("android")
    expect(pushPlatform(ready)).toBe("desktop")
  })
})

describe("pushErrorCode", () => {
  it("maps the Push API failures to actionable codes", () => {
    expect(pushErrorCode(new DOMException("blocked", "NotAllowedError"))).toBe("permission")
    expect(pushErrorCode(new DOMException("no service", "AbortError"))).toBe("push-service")
    expect(pushErrorCode(new DOMException("no push", "NotSupportedError"))).toBe("unsupported")
    expect(pushErrorCode(new DOMException("insecure", "SecurityError"))).toBe("insecure")
    expect(pushErrorCode(new DOMException("offline", "NetworkError"))).toBe("network")
  })

  it("falls back to unknown, never throws", () => {
    expect(pushErrorCode(new Error("boom"))).toBe("unknown")
    expect(pushErrorCode(null)).toBe("unknown")
    expect(pushErrorCode("oops")).toBe("unknown")
  })
})

describe("requestNotificationPermission", () => {
  it("does not prompt when the answer is already known", async () => {
    let prompted = false
    const api = {
      permission: "granted" as NotificationPermission,
      requestPermission: () => {
        prompted = true
        return "granted" as NotificationPermission
      },
    }
    expect(await requestNotificationPermission(api)).toBe("granted")
    expect(prompted).toBe(false)
    expect(await requestNotificationPermission({ ...api, permission: "denied" })).toBe("denied")
  })

  it("reads the promise returned by modern browsers", async () => {
    const api = {
      permission: "default" as NotificationPermission,
      requestPermission: () => Promise.resolve("granted" as NotificationPermission),
    }
    expect(await requestNotificationPermission(api)).toBe("granted")
  })

  it("reads the callback used by old Chrome and WebViews", async () => {
    const api: {
      permission: NotificationPermission
      requestPermission: (cb?: (permission: NotificationPermission) => void) => void
    } = {
      permission: "default",
      requestPermission: (cb) => cb?.("granted"),
    }
    expect(await requestNotificationPermission(api)).toBe("granted")
  })

  it("treats a synchronous answer and a throw as final", async () => {
    expect(
      await requestNotificationPermission({
        permission: "default",
        requestPermission: () => "denied",
      })
    ).toBe("denied")
    expect(
      await requestNotificationPermission({
        permission: "default",
        requestPermission: () => {
          throw new Error("no prompt")
        },
      })
    ).toBe("default")
  })

  it("gives up instead of leaving the button spinning forever", async () => {
    vi.useFakeTimers()
    try {
      const pending = requestNotificationPermission(
        { permission: "default", requestPermission: () => undefined },
        5_000
      )
      await vi.advanceTimersByTimeAsync(5_000)
      expect(await pending).toBe("default")
    } finally {
      vi.useRealTimers()
    }
  })
})

describe("base64url", () => {
  it("round-trips arbitrary bytes", () => {
    const bytes = Uint8Array.from([0, 1, 2, 250, 251, 252, 253, 254, 255])
    const encoded = bytesToBase64Url(bytes.buffer)
    expect(encoded).not.toMatch(/[+/=]/)
    expect([...base64UrlToBytes(encoded)]).toEqual([...bytes])
  })

  it("decodes the embedded VAPID key to a 65-byte P-256 point", () => {
    const bytes = base64UrlToBytes(VAPID_PUBLIC_KEY)
    expect(bytes).toHaveLength(65)
    expect(bytes[0]).toBe(4)
  })
})
