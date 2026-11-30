import { useCallback, useEffect, useState } from "react"
import { Bell, Send, Smartphone } from "lucide-react"
import { useT } from "@/lib/i18n"
import { sendTestPush } from "@/lib/supabase/functions"
import {
  detectPushEnv,
  pushBlockedReason,
  pushPlatform,
  type PushBlockedReason,
} from "@/lib/utils/push"
import {
  isThisDeviceSubscribed,
  PushError,
  subscribeToPush,
  unsubscribeFromPush,
} from "@/lib/push"

type Status = "checking" | PushBlockedReason | "denied" | "off" | "on"
type Busy = "enable" | "disable" | "test" | "check" | null

const MUTED = "rgba(255,255,255,0.55)"
const ERROR = "#FCA5A5"
const SUCCESS = "#4ADE80"

export default function NotificationSettings() {
  const { t } = useT()
  const [status, setStatus] = useState<Status>("checking")
  const [busy, setBusy] = useState<Busy>(null)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  const env = detectPushEnv()
  // Where the "allow notifications" setting lives on this device.
  const platformHint = {
    android: t("Android: Settings → Apps → Chrome → Notifications. Battery saver can also delay them."),
    ios: t("iPhone and iPad: Settings → Notifications → Blyppo."),
    desktop: t("Computer: lock icon in the address bar → Notifications → Allow."),
  }[pushPlatform(env)]

  /** Every failure gets a message that says what to do, not a raw DOMException. */
  function describeFailure(err: unknown): string {
    if (err instanceof PushError) {
      switch (err.code) {
        case "permission":
          return t(
            "Notifications are blocked for Blyppo. Allow them in your browser or phone settings, then check again."
          )
        case "push-service":
          return t(
            "This phone cannot reach the push service. Check that Google Play services is enabled, or try Chrome."
          )
        case "unsupported":
          return t(
            "This browser cannot receive notifications. Install Chrome (Android) or Firefox, then open Blyppo there."
          )
        case "insecure":
          return t("Open Blyppo over HTTPS to enable notifications.")
        case "network":
          return t("No internet connection. Check your connection and try again.")
        case "sw":
          return t(
            "Private browsing or a storage setting blocks notifications. Open a normal window and try again."
          )
        case "save":
          return t(
            "This device is ready but the subscription could not be saved. Check your connection and try again."
          )
        case "unknown":
          break
      }
    }
    return t("Could not enable notifications: {message}", {
      message: err instanceof Error ? err.message : String(err),
    })
  }

  const check = useCallback(async () => {
    setError(null)
    const blocked = pushBlockedReason(detectPushEnv())
    if (blocked) {
      setStatus(blocked)
      return
    }
    if (Notification.permission === "denied") {
      setStatus("denied")
      return
    }
    try {
      setStatus((await isThisDeviceSubscribed()) ? "on" : "off")
    } catch (err) {
      setStatus("off")
      setError(t("Could not check notifications: {message}", { message: (err as Error).message }))
    }
  }, [t])

  useEffect(() => {
    void check()
  }, [check])

  async function onEnable() {
    setBusy("enable")
    setError(null)
    setMessage(null)
    try {
      const result = await subscribeToPush()
      if (!result.ok) {
        setStatus(result.reason === "denied" ? "denied" : "off")
        if (result.reason === "dismissed") {
          setError(
            t(
              "Your browser did not show the permission request. Allow notifications for this site from the lock icon next to the address, then try again."
            )
          )
        }
        return
      }
      setStatus("on")
      setMessage(t("Notifications are enabled on this device."))
    } catch (err) {
      setError(describeFailure(err))
    } finally {
      setBusy(null)
    }
  }

  async function onDisable() {
    setBusy("disable")
    setError(null)
    setMessage(null)
    try {
      await unsubscribeFromPush()
      setStatus("off")
      setMessage(t("Notifications are disabled on this device."))
    } catch (err) {
      setError(t("Could not disable notifications: {message}", { message: (err as Error).message }))
    } finally {
      setBusy(null)
    }
  }

  async function onTest() {
    setBusy("test")
    setError(null)
    setMessage(null)
    try {
      const result = await sendTestPush({
        title: "Blyppo",
        body: t("The test notification works: you are all set for Blyppo news."),
      })
      setMessage(
        result.sent > 0
          ? t("Test notification sent to {n} device(s).", { n: result.sent })
          : t("No device is subscribed for this account yet.")
      )
    } catch (err) {
      setError(t("Could not send the test notification: {message}", { message: (err as Error).message }))
    } finally {
      setBusy(null)
    }
  }

  async function onCheck() {
    setBusy("check")
    setMessage(null)
    await check()
    setBusy(null)
  }

  const primaryButton =
    "inline-flex items-center gap-2 min-h-11 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-brand hover:bg-brand-hover disabled:opacity-50 transition-colors"
  const secondaryButton =
    "inline-flex items-center gap-2 min-h-11 px-4 py-2.5 rounded-xl text-sm font-semibold text-white/70 border border-white/10 hover:bg-white/5 disabled:opacity-50 transition-colors"

  return (
    <section
      aria-labelledby="notifications-title"
      className="p-6 rounded-2xl mt-6"
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      <div className="flex items-center gap-1.5 mb-0.5">
        <Bell size={14} style={{ color: "#A78BFA" }} />
        <h2 id="notifications-title" className="font-bold text-white">
          {t("Notifications")}
        </h2>
      </div>
      <p className="text-xs mb-4" style={{ color: MUTED }}>
        {t("App news and important account updates on this device. Nothing else: no ads, no email.")}
      </p>

      {status === "checking" && (
        <p className="text-sm" style={{ color: MUTED }}>
          {t("Checking notifications…")}
        </p>
      )}

      {status === "in-app" && (
        <p className="text-sm" style={{ color: MUTED }}>
          {t(
            "Notifications do not work inside the app you came from. Open Blyppo in Chrome or Safari."
          )}
        </p>
      )}

      {status === "browser" && (
        <p className="text-sm" style={{ color: MUTED }}>
          {t(
            "This browser cannot receive notifications. Install Chrome (Android) or Firefox, then open Blyppo there."
          )}
        </p>
      )}

      {status === "insecure" && (
        <p className="text-sm" style={{ color: MUTED }}>
          {t("Open Blyppo over HTTPS to enable notifications.")}
        </p>
      )}

      {status === "ios-install" && (
        <p className="text-sm" style={{ color: MUTED }}>
          {t(
            "On iPhone, open Blyppo in Safari, tap Share, then Add to Home Screen. Notifications work only in the installed app."
          )}
        </p>
      )}

      {status === "denied" && (
        <div>
          <p className="text-sm" style={{ color: MUTED }}>
            {t(
              "Notifications are blocked for Blyppo. Allow them in your browser or phone settings, then check again."
            )}
          </p>
          <p className="text-[11px] mt-2" style={{ color: "rgba(255,255,255,0.45)" }}>
            {platformHint}
          </p>
          <button
            type="button"
            onClick={onCheck}
            disabled={busy !== null}
            className={`${secondaryButton} mt-3`}
          >
            {busy === "check" ? t("Checking…") : t("Check again")}
          </button>
        </div>
      )}

      {status === "off" && (
        <div>
          <button
            type="button"
            onClick={onEnable}
            disabled={busy !== null}
            className={primaryButton}
          >
            <Bell size={15} />
            {busy === "enable" ? t("Enabling…") : t("Enable notifications")}
          </button>
          <p className="text-[11px] mt-2" style={{ color: MUTED }}>
            {t("You can turn them off at any time.")}
          </p>
        </div>
      )}

      {status === "on" && (
        <div>
          <p className="text-sm font-semibold" style={{ color: SUCCESS }}>
            {t("Notifications are enabled on this device.")}
          </p>
          <div className="flex flex-wrap gap-2 mt-3">
            <button
              type="button"
              onClick={onTest}
              disabled={busy !== null}
              className={primaryButton}
            >
              <Send size={15} />
              {busy === "test" ? t("Sending...") : t("Send a test notification")}
            </button>
            <button
              type="button"
              onClick={onDisable}
              disabled={busy !== null}
              className={secondaryButton}
            >
              {busy === "disable" ? t("Disabling…") : t("Disable notifications")}
            </button>
          </div>
          <p className="text-[11px] mt-3" style={{ color: "rgba(255,255,255,0.45)" }}>
            {t("Notifications can also be blocked by your phone settings. {hint}", {
              hint: platformHint,
            })}
          </p>
        </div>
      )}

      {message && (
        <p role="status" className="text-xs mt-3" style={{ color: SUCCESS }}>
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="text-xs mt-3" style={{ color: ERROR }}>
          {error}
        </p>
      )}

      <p className="text-[11px] mt-4 flex items-start gap-1.5" style={{ color: "rgba(255,255,255,0.45)" }}>
        <Smartphone size={12} className="shrink-0 mt-0.5" />
        <span>
          {t(
            "iPhone and iPad: notifications require the app installed on the home screen (iOS 16.4 or later)."
          )}
        </span>
      </p>
    </section>
  )
}
