import { CompanyBadge, Logo } from "@/components/ui/Logo"
import LanguageSwitch from "@/components/ui/LanguageSwitch"
import NotificationSettings from "@/components/ui/NotificationSettings"
import { useT } from "@/lib/i18n"

/**
 * One-time offer to turn notifications on, shown after the first sign-in on
 * this device. "Continue" always works: the card stays in the profile.
 */
export default function NotificationsOnboarding({ onDone }: { onDone: () => void }) {
  const { t } = useT()

  return (
    <div
      className="relative min-h-screen flex items-center justify-center px-4 py-10"
      style={{ background: "#0F0F12" }}
    >
      <LanguageSwitch className="absolute top-4 right-4" />
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <Logo size="lg" byline />
        </div>

        <h1 className="text-xl font-bold text-white mb-1">{t("Stay in the loop")}</h1>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.55)" }}>
          {t(
            "Turn on notifications on this device to get Blyppo news. You can also do it later from your profile."
          )}
        </p>

        <NotificationSettings />

        <button
          type="button"
          onClick={onDone}
          className="w-full mt-6 py-2.5 rounded-xl text-sm font-semibold text-white transition-all duration-200 bg-[#7C5CFF] hover:bg-[#8B6BFF] hover:shadow-[0_0_20px_rgba(124,92,255,0.4)]"
        >
          {t("Continue")}
        </button>

        <div className="flex justify-center mt-8">
          <CompanyBadge />
        </div>
      </div>
    </div>
  )
}
