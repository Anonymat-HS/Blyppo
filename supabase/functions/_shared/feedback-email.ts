import { json } from "./http.ts"

export interface FeedbackConfig {
  webhookSecret: string
  apiKey: string
  from: string
  to: string
}

type FeedbackRecord = Record<string, unknown> & { id?: unknown }
type WebhookEvent = Record<string, unknown> & { record?: unknown }

function asText(value: unknown): string {
  return typeof value === "string" ? value : ""
}

function formatEmail(record: FeedbackRecord): { subject: string; text: string } {
  const kind = asText(record.kind) || "feedback"
  const reason = asText(record.reason)
  const lines = [
    `Type : ${kind}`,
    `Motif : ${reason || "-"}`,
    `Page : ${asText(record.page) || "-"}`,
    `Note : ${record.rating ?? "-"}`,
    "",
    asText(record.message) || "(aucun message)",
  ]
  const snapshot = asText(record.snapshot)
  if (snapshot) lines.push("", `Extrait : ${snapshot}`)
  lines.push("", `ID : ${asText(record.id)}`)
  return {
    subject: `[Blyppo] Signalement ${kind}${reason ? ` — ${reason}` : ""}`,
    text: lines.join("\n"),
  }
}

/**
 * Database webhook handler: emails every new feedback row to the owner.
 * The webhook is public, so the shared secret is the only gate; each send uses
 * the row id as an idempotency key in case Supabase replays the event.
 */
export async function handleFeedbackWebhook(
  req: Request,
  config: FeedbackConfig,
  send: typeof fetch = fetch,
): Promise<Response> {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405)

  if (!config.webhookSecret) {
    console.error("FEEDBACK_WEBHOOK_SECRET is not configured")
    return json({ error: "Email notifications are not configured" }, 500)
  }
  if (req.headers.get("x-webhook-secret") !== config.webhookSecret) {
    return json({ error: "Unauthorized" }, 401)
  }

  let event: WebhookEvent
  try {
    event = ((await req.json()) as WebhookEvent)
  } catch {
    return json({ error: "Invalid payload" }, 400)
  }
  if (!event || typeof event !== "object")
    return json({ error: "Invalid payload" }, 400)

  if (
    event.type !== "INSERT" ||
    event.table !== "feedback" ||
    event.schema !== "public"
  ) {
    return new Response(null, { status: 204 })
  }

  const record = event.record
  if (
    !record ||
    typeof record !== "object" ||
    typeof (record as FeedbackRecord).id !== "string"
  ) {
    return json({ error: "Invalid payload" }, 400)
  }

  const missing = (["apiKey", "from", "to"] as const).filter(
    (key) => !config[key],
  )
  if (missing.length) {
    console.error(`Missing feedback email settings: ${missing.join(", ")}`)
    return json({ error: "Email notifications are not configured" }, 500)
  }

  const { subject, text } = formatEmail(record as FeedbackRecord)
  try {
    const res = await send("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        // Resend blocks requests without a User-Agent (error 1010).
        "User-Agent": "Blyppo-Feedback-Webhook/1.0",
        "Idempotency-Key": `feedback/${(record as FeedbackRecord).id}`,
      },
      body: JSON.stringify({
        from: config.from,
        to: [config.to],
        subject,
        text,
      }),
    })
    if (!res.ok) {
      console.error(
        "Resend refused the email:",
        res.status,
        (await res.text()).slice(0, 300),
      )
      return json({ error: "Email delivery failed" }, 502)
    }
    return json({ sent: true })
  } catch (err) {
    console.error(
      "Resend call failed:",
      err instanceof Error ? err.message : String(err),
    )
    return json({ error: "Email delivery failed" }, 502)
  }
}
