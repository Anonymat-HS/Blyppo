import {
  deletePushSubscription,
  isPushSubscriptionSaved,
  savePushSubscription,
} from "@/lib/api"
import {
  base64UrlToBytes,
  pushErrorCode,
  requestNotificationPermission,
  type PushErrorCode,
} from "./utils/push"
import { VAPID_PUBLIC_KEY } from "./pushVapid"

const SERVICE_WORKER_URL = "/sw.js"

/** A failure the UI can explain, instead of a raw DOMException message. */
export class PushError extends Error {
  readonly code: PushErrorCode

  constructor(code: PushErrorCode, message: string) {
    super(message)
    this.name = "PushError"
    this.code = code
  }
}

function sameKey(a: ArrayBuffer | null | undefined, b: ArrayBuffer): boolean {
  if (!a) return false
  const left = new Uint8Array(a)
  const right = new Uint8Array(b)
  return left.length === right.length && left.every((byte, i) => byte === right[i])
}

async function registerServiceWorker(): Promise<ServiceWorkerRegistration> {
  if (!("serviceWorker" in navigator)) {
    throw new PushError("unsupported", "This browser has no service worker")
  }
  try {
    await navigator.serviceWorker.register(SERVICE_WORKER_URL, { scope: "/" })
    // A registration that never activates (private mode, broken script) hangs forever.
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<never>((_, reject) => {
        setTimeout(
          () => reject(new PushError("sw", "The service worker did not start")),
          15_000
        )
      }),
    ])
  } catch (err) {
    throw err instanceof PushError ? err : new PushError("sw", (err as Error).message)
  }
}

/** The browser's subscription for this device, if it has one. */
export async function currentPushSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

/** True only when the browser is subscribed *and* the sender knows about it. */
export async function isThisDeviceSubscribed(): Promise<boolean> {
  const subscription = await currentPushSubscription()
  return subscription ? isPushSubscriptionSaved(subscription.endpoint) : false
}

export type SubscribeResult = { ok: true } | { ok: false; reason: "denied" | "dismissed" }

/**
 * Asks permission, subscribes this device and stores it. Call from a click:
 * browsers only show the permission prompt on a user gesture.
 */
export async function subscribeToPush(): Promise<SubscribeResult> {
  if (!("Notification" in window)) {
    throw new PushError("unsupported", "Notifications are not available in this browser")
  }
  if (Notification.permission === "denied") return { ok: false, reason: "denied" }

  // Registering before the prompt keeps "storage blocked" separate from "permission refused":
  // private mode must fail here, not after the user has accepted.
  const registration = await registerServiceWorker()

  const permission = await requestNotificationPermission()
  if (permission === "denied") return { ok: false, reason: "denied" }
  if (permission !== "granted") return { ok: false, reason: "dismissed" }

  // A fresh copy guarantees an ArrayBuffer-backed view for the Push API types.
  const applicationServerKey = new Uint8Array(base64UrlToBytes(VAPID_PUBLIC_KEY)).buffer
  let existing: PushSubscription | null
  try {
    existing = await registration.pushManager.getSubscription()
    // A subscription made with an older VAPID key can never receive our pushes.
    if (existing && !sameKey(existing.options?.applicationServerKey, applicationServerKey)) {
      await existing.unsubscribe()
      existing = null
    }
  } catch (err) {
    throw new PushError(pushErrorCode(err), (err as Error).message)
  }

  let subscription: PushSubscription
  try {
    subscription =
      existing ??
      (await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      }))
  } catch (err) {
    throw new PushError(pushErrorCode(err), (err as Error).message)
  }

  const json = subscription.toJSON()
  const keys = json.keys
  if (!json.endpoint || !keys?.p256dh || !keys.auth) {
    throw new PushError("unknown", "The browser returned an incomplete subscription")
  }

  try {
    await savePushSubscription({
      endpoint: json.endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
      user_agent: navigator.userAgent.slice(0, 300),
    })
  } catch (err) {
    throw new PushError("save", (err as Error).message)
  }
  return { ok: true }
}

/** Removes the row first: if the database call fails, the browser subscription stays usable. */
export async function unsubscribeFromPush(): Promise<void> {
  const subscription = await currentPushSubscription()
  if (!subscription) return
  await deletePushSubscription(subscription.endpoint)
  await subscription.unsubscribe()
}
