import {
  deletePushSubscription,
  isPushSubscriptionSaved,
  savePushSubscription,
} from "@/lib/api"
import { base64UrlToBytes } from "./utils/push"
import { VAPID_PUBLIC_KEY } from "./pushVapid"

const SERVICE_WORKER_URL = "/sw.js"

function sameKey(a: ArrayBuffer | null | undefined, b: ArrayBuffer): boolean {
  if (!a) return false
  const left = new Uint8Array(a)
  const right = new Uint8Array(b)
  return left.length === right.length && left.every((byte, i) => byte === right[i])
}

async function registerServiceWorker(): Promise<ServiceWorkerRegistration> {
  await navigator.serviceWorker.register(SERVICE_WORKER_URL, { scope: "/" })
  return navigator.serviceWorker.ready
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
  if (!("Notification" in window)) throw new Error("Notifications are not available in this browser")
  if (Notification.permission === "denied") return { ok: false, reason: "denied" }

  const permission = await Notification.requestPermission()
  if (permission === "denied") return { ok: false, reason: "denied" }
  if (permission !== "granted") return { ok: false, reason: "dismissed" }

  const registration = await registerServiceWorker()
  // A fresh copy guarantees an ArrayBuffer-backed view for the Push API types.
  const applicationServerKey = new Uint8Array(base64UrlToBytes(VAPID_PUBLIC_KEY)).buffer
  let existing = await registration.pushManager.getSubscription()
  // A subscription made with an older VAPID key can never receive our pushes.
  if (existing && !sameKey(existing.options?.applicationServerKey, applicationServerKey)) {
    await existing.unsubscribe()
    existing = null
  }
  const subscription =
    existing ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey,
    }))

  const json = subscription.toJSON()
  const keys = json.keys
  if (!json.endpoint || !keys?.p256dh || !keys.auth) {
    throw new Error("The browser returned an incomplete subscription")
  }

  await savePushSubscription({
    endpoint: json.endpoint,
    p256dh: keys.p256dh,
    auth: keys.auth,
    user_agent: navigator.userAgent.slice(0, 300),
  })
  return { ok: true }
}

/** Removes the row first: if the database call fails, the browser subscription stays usable. */
export async function unsubscribeFromPush(): Promise<void> {
  const subscription = await currentPushSubscription()
  if (!subscription) return
  await deletePushSubscription(subscription.endpoint)
  await subscription.unsubscribe()
}
