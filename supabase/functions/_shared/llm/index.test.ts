import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { generateQuiz } from "./index"

const ENVS: Record<string, string> = {
  LLM_PROVIDER: "groq",
  GROQ_API_KEY: "test-key",
  GROQ_VISION_MODEL: "test-vision-model",
}

function answer(content: string) {
  return new Response(
    JSON.stringify({ choices: [{ message: { content } }] }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  )
}

describe("generateQuiz with course images", () => {
  let sent: Record<string, unknown>

  beforeEach(() => {
    vi.stubGlobal("Deno", { env: { get: (key: string) => ENVS[key] } })
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      sent = JSON.parse(String(init.body))
      const linked = sent.model === "test-vision-model"
      const questions = [
        {
          type: "single",
          question: "Que montre ce schéma ?",
          options: ["a", "b", "c", "d"],
          answer_index: 0,
          explication: "E",
          ...(linked ? { image_index: 0 } : {}),
        },
      ]
      return answer(JSON.stringify({ questions }))
    })
  })

  afterEach(() => vi.unstubAllGlobals())

  it("sends the images to a vision model and links the returned question", async () => {
    const items = await generateQuiz("Texte du cours", 5, {
      images: [{ id: "img-1", mime: "image/png", data: "AAAA" }],
    })
    expect(sent.model).toBe("test-vision-model")
    const content = (sent.messages as { content: unknown[] }[])[0].content
    expect(content[0]).toMatchObject({ type: "text" })
    expect(content[1]).toEqual({
      type: "image_url",
      image_url: { url: "data:image/png;base64,AAAA" },
    })
    expect(items[0]).toMatchObject({ image_id: "img-1" })
    expect(items[0]).not.toHaveProperty("imageIndex")
  })

  it("keeps the text-only model and adds no image column without images", async () => {
    const items = await generateQuiz("Texte du cours", 5)
    expect(sent.model).toBe("openai/gpt-oss-120b")
    expect(typeof (sent.messages as { content: string }[])[0].content).toBe("string")
    expect(items[0]).not.toHaveProperty("image_id")
  })
})
