import { serve } from "https://deno.land/std@0.224.0/http/server.ts"
import * as webpush from "jsr:@negrel/webpush@0.5.0"
import { authenticate, handle, HttpError, json } from "../_shared/http.ts"

// Sends one Web Push notification. Signed-in users can notify their own
// devices; a broadcast to every subscriber needs an email in PUSH_ADMIN_EMAILS.
// The VAPID private key lives in the VAPID_KEYS secret and never reaches the app.

interface PushRow {
  id: string
  endpoint: string
  p256dh: string
  auth: string
}

interface PushBody {
  title?: unknown
  body?: unknown
  url?: unknown
  broadcast?: unknown
}

const MAX_TITLE = 120
const MAX_BODY = 500
const BATCH = 20

function text(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : ""
}

/** Root-relative paths only: a notification must never open another site. */
function appPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/")) return "/"
  return value.slice(0, 500)
}

async function applicationServer(): Promise<webpush.ApplicationServer> {
  const raw = Deno.env.get("VAPID_KEYS")
  if (!raw) throw new HttpError(500, "Push notifications are not configured")
  const vapidKeys = await webpush.importVapidKeys(JSON.parse(raw), { extractable: false })
  return await webpush.ApplicationServer.new({
    contactInformation: Deno.env.get("VAPID_SUBJECT") ?? "https://blyppo.vercel.app",
    vapidKeys,
  })
}

serve((req) =>
  handle(req, async () => {
    const { supabase, user } = await authenticate(req)
    const input = (await req.json().catch(() => ({}))) as PushBody

    const title = text(input.title, MAX_TITLE)
    const message = text(input.body, MAX_BODY)
    if (!title || !message) throw new HttpError(400, "A title and a message are required")

    const broadcast = input.broadcast === true
    if (broadcast) {
      const admins = (Deno.env.get("PUSH_ADMIN_EMAILS") ?? "")
        .split(",")
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean)
      if (!admins.includes((user.email ?? "").toLowerCase())) {
        throw new HttpError(403, "Not allowed to broadcast")
      }
    }

    let query = supabase
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth")
    if (!broadcast) query = query.eq("user_id", user.id)

    const { data, error } = await query
    if (error) throw new Error(error.message)
    const rows = (data ?? []) as PushRow[]

    const server = await applicationServer()
    const payload = JSON.stringify({ title, body: message, url: appPath(input.url) })
    const gone: string[] = []
    let sent = 0
    let failed = 0

    // Small batches keep the function inside the push services' rate limits.
    for (let start = 0; start < rows.length; start += BATCH) {
      const batch = rows.slice(start, start + BATCH)
      const results = await Promise.allSettled(
        batch.map(async (row) => {
          await server
            .subscribe({ endpoint: row.endpoint, keys: { p256dh: row.p256dh, auth: row.auth } })
            .pushTextMessage(payload, { urgency: webpush.Urgency.High, ttl: 3600 })
          return row
        })
      )

      results.forEach((result, index) => {
        if (result.status === "fulfilled") {
          sent++
          return
        }
        const row = batch[index]
        const reason = result.reason
        if (
          reason instanceof webpush.PushMessageError &&
          (reason.isGone() || reason.response.status === 404)
        ) {
          gone.push(row.id)
          return
        }
        failed++
        console.error(`push to subscription ${row.id} failed:`, reason instanceof Error ? reason.message : String(reason))
      })
    }

    if (gone.length) {
      const { error: deleteError } = await supabase
        .from("push_subscriptions")
        .delete()
        .in("id", gone)
      if (deleteError) console.error("could not remove expired subscriptions:", deleteError.message)
    }

    // Real failures (not just expired devices) must reach the caller.
    if (rows.length > 0 && sent === 0 && gone.length === 0) {
      throw new HttpError(502, "The notification could not be delivered. Please try again.")
    }

    return json({ sent, failed, removed: gone.length, total: rows.length })
  })
)
