import { describe, expect, it } from "vitest"
import {
  base64UrlToBytes,
  bytesToBase64Url,
  pushBlockedReason,
  type PushEnv,
} from "./push"
import { VAPID_PUBLIC_KEY } from "../pushVapid"

const ready: PushEnv = {
  secure: true,
  serviceWorker: true,
  pushManager: true,
  notification: true,
  ios: false,
  standalone: false,
}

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
