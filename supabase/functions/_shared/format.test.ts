import { describe, expect, it } from "vitest"
import { hasSignature } from "./format"

const enc = (text: string) => new TextEncoder().encode(text)

describe("hasSignature", () => {
  it("reads real PDF and ZIP headers", () => {
    expect(hasSignature(enc("%PDF-1.7"), "pdf")).toBe(true)
    expect(hasSignature(new Uint8Array([0x50, 0x4b, 0x03, 0x04]), "zip")).toBe(true)
  })

  it("rejects a renamed file", () => {
    expect(hasSignature(enc("just text"), "pdf")).toBe(false)
    expect(hasSignature(enc("just text"), "zip")).toBe(false)
  })

  it("does not constrain plain text", () => {
    expect(hasSignature(new Uint8Array(), "text")).toBe(true)
  })
})
