import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { handleFeedbackWebhook, type FeedbackConfig } from "./feedback-email"

const config: FeedbackConfig = {
  webhookSecret: "secret-webhook",
  apiKey: "re_never_print_this",
  from: "onboarding@resend.dev",
  to: "owner@example.com",
}

function insert(
  body: unknown = {
    type: "INSERT",
    schema: "public",
    table: "feedback",
    record: {
      id: "11111111-1111-4111-8111-111111111111",
      kind: "question",
      reason: "wrong_answer",
      message: "La réponse est fausse",
      page: "quiz",
      snapshot: "Quelle est la capitale ?",
    },
  },
) {
  return new Request(
    "https://example.supabase.co/functions/v1/notify-feedback",
    {
      method: "POST",
      headers: { "x-webhook-secret": config.webhookSecret },
      body: JSON.stringify(body),
    },
  )
}

function okSend() {
  return vi.fn<typeof fetch>(async () => new Response(null, { status: 200 }))
}

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

describe("feedback webhook", () => {
  it("rejects a request without the shared secret", async () => {
    const send = okSend()
    const req = new Request(
      "https://example.supabase.co/functions/v1/notify-feedback",
      {
        method: "POST",
        body: JSON.stringify({}),
      },
    )

    const res = await handleFeedbackWebhook(req, config, send)

    expect(res.status).toBe(401)
    expect(send).not.toHaveBeenCalled()
  })

  it("rejects a wrong shared secret", async () => {
    const send = okSend()
    const req = new Request(
      "https://example.supabase.co/functions/v1/notify-feedback",
      {
        method: "POST",
        headers: { "x-webhook-secret": "wrong" },
        body: JSON.stringify({}),
      },
    )

    const res = await handleFeedbackWebhook(req, config, send)

    expect(res.status).toBe(401)
    expect(send).not.toHaveBeenCalled()
  })

  it("ignores events that are not feedback inserts", async () => {
    const send = okSend()

    const update = await handleFeedbackWebhook(
      insert({ ...(await insert().json()), type: "UPDATE" }),
      config,
      send,
    )
    const otherTable = await handleFeedbackWebhook(
      insert({ ...(await insert().json()), table: "quizzes" }),
      config,
      send,
    )

    expect(update.status).toBe(204)
    expect(otherTable.status).toBe(204)
    expect(send).not.toHaveBeenCalled()
  })

  it("sends one email to the owner with the report details", async () => {
    const send = okSend()

    const res = await handleFeedbackWebhook(insert(), config, send)

    expect(res.status).toBe(200)
    expect(send).toHaveBeenCalledTimes(1)
    const [url, init] = send.mock.calls[0]
    expect(url).toBe("https://api.resend.com/emails")
    const headers = new Headers(init?.headers)
    expect(headers.get("Authorization")).toBe(`Bearer ${config.apiKey}`)
    expect(headers.get("User-Agent")).toBeTruthy()
    expect(headers.get("Idempotency-Key")).toBe(
      "feedback/11111111-1111-4111-8111-111111111111",
    )
    const body = JSON.parse(init?.body as string)
    expect(body.from).toBe(config.from)
    expect(body.to).toEqual([config.to])
    expect(body.subject).toContain("question")
    expect(body.text).toContain("La réponse est fausse")
    expect(body.text).toContain("Quelle est la capitale ?")
    expect(body.html).toBeUndefined()
  })

  it("uses the feedback id as the idempotency key so webhook retries do not duplicate emails", async () => {
    const send = okSend()

    await handleFeedbackWebhook(insert(), config, send)
    await handleFeedbackWebhook(insert(), config, send)

    const keys = send.mock.calls.map(([, init]) =>
      new Headers(init?.headers).get("Idempotency-Key"),
    )
    expect(keys).toEqual([
      "feedback/11111111-1111-4111-8111-111111111111",
      "feedback/11111111-1111-4111-8111-111111111111",
    ])
  })

  it("returns 502 without echoing the API key when Resend refuses the email", async () => {
    const send = vi.fn<typeof fetch>(
      async () =>
        new Response(JSON.stringify({ message: "Invalid API key" }), {
          status: 401,
        }),
    )

    const res = await handleFeedbackWebhook(insert(), config, send)

    expect(res.status).toBe(502)
    expect(await res.text()).not.toContain(config.apiKey)
  })

  it("returns 502 when the email provider is unreachable", async () => {
    const send = vi.fn<typeof fetch>(async () => {
      throw new Error(`network failure with ${config.apiKey}`)
    })

    const res = await handleFeedbackWebhook(insert(), config, send)

    expect(res.status).toBe(502)
    expect(await res.text()).not.toContain(config.apiKey)
  })

  it("rejects non-POST requests and malformed payloads", async () => {
    const send = okSend()
    const get = new Request(
      "https://example.supabase.co/functions/v1/notify-feedback",
      {
        method: "GET",
        headers: { "x-webhook-secret": config.webhookSecret },
      },
    )
    const broken = new Request(
      "https://example.supabase.co/functions/v1/notify-feedback",
      {
        method: "POST",
        headers: { "x-webhook-secret": config.webhookSecret },
        body: "not-json",
      },
    )

    expect((await handleFeedbackWebhook(get, config, send)).status).toBe(405)
    expect((await handleFeedbackWebhook(broken, config, send)).status).toBe(400)
    expect(send).not.toHaveBeenCalled()
  })

  it("fails closed when a required setting is missing", async () => {
    const send = okSend()

    const res = await handleFeedbackWebhook(
      insert(),
      { ...config, apiKey: "" },
      send,
    )

    expect(res.status).toBe(500)
    expect(send).not.toHaveBeenCalled()
  })
})
