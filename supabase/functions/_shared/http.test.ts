import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { handle } from "./http"

const handler = async () => new Response("ok")

function request(origin?: string) {
  return new Request("https://functions.example/generate-quiz", {
    method: "POST",
    headers: origin ? { Origin: origin } : {},
  })
}

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}))
afterEach(() => vi.unstubAllGlobals())

describe("CORS", () => {
  it("fails closed when ALLOWED_ORIGINS is missing", async () => {
    vi.stubGlobal("Deno", { env: { get: () => undefined } })
    const res = await handle(request("https://blyppo.vercel.app"), handler)
    expect(res.status).toBe(500)
    expect(res.headers.get("Access-Control-Allow-Origin")).toBeNull()
  })

  it("allows only the listed origins", async () => {
    vi.stubGlobal("Deno", {
      env: { get: () => "https://blyppo.vercel.app,http://localhost:8443" },
    })
    const allowed = await handle(request("https://blyppo.vercel.app"), handler)
    expect(allowed.status).toBe(200)
    expect(allowed.headers.get("Access-Control-Allow-Origin")).toBe("https://blyppo.vercel.app")
    expect(allowed.headers.get("Vary")).toBe("Origin")

    const blocked = await handle(request("https://evil.example"), handler)
    expect(blocked.status).toBe(200)
    expect(blocked.headers.get("Access-Control-Allow-Origin")).toBeNull()
  })
})
