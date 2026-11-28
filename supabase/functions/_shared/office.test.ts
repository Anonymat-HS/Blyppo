import { describe, expect, it } from "vitest"
import { zipSync } from "fflate"
import { decodeText, DEFAULT_LIMITS, extractOfficeText, officeFormat, OfficeError } from "./office"

const enc = (text: string) => new TextEncoder().encode(text)

const docx = (paragraphs: string[]) =>
  zipSync({
    "word/document.xml": enc(
      `<?xml version="1.0"?><w:document xmlns:w="x"><w:body>${paragraphs
        .map((p) => `<w:p><w:r><w:t>${p}</w:t></w:r></w:p>`)
        .join("")}</w:body></w:document>`
    ),
  })

const pptx = (slides: string[][]) =>
  zipSync(
    Object.fromEntries(
      slides.map((paragraphs, index) => [
        `ppt/slides/slide${index + 1}.xml`,
        enc(
          `<p:sld xmlns:a="x"><p:cSld><p:spTree>${paragraphs
            .map((p) => `<a:p><a:r><a:t>${p}</a:t></a:r></a:p>`)
            .join("")}</p:spTree></p:cSld></p:sld>`
        ),
      ])
    )
  )

const odf = (paragraphs: string[]) =>
  zipSync({
    "content.xml": enc(
      `<office:document-content><office:body><text:p>${paragraphs.join(
        "</text:p><text:p>"
      )}</text:p></office:body></office:document-content>`
    ),
  })

const epub = (chapters: Record<string, string>) =>
  zipSync(
    Object.fromEntries(
      Object.entries(chapters).map(([name, body]) => [
        name,
        enc(`<html><body><h1>Titre</h1><p>${body}</p></body></html>`),
      ])
    )
  )

describe("officeFormat", () => {
  it("recognises the supported extensions, case-insensitively", () => {
    expect(officeFormat("Cours.DOCX")).toBe("docx")
    expect(officeFormat("slides.pptx")).toBe("pptx")
    expect(officeFormat("notes.odt")).toBe("odt")
    expect(officeFormat("deck.odp")).toBe("odp")
    expect(officeFormat("book.epub")).toBe("epub")
  })

  it("returns null for unsupported or extension-less names", () => {
    expect(officeFormat("scan.pdf")).toBeNull()
    expect(officeFormat("legacy.doc")).toBeNull()
    expect(officeFormat("README")).toBeNull()
  })
})

describe("extractOfficeText", () => {
  it("reads Word paragraphs in order", () => {
    const text = extractOfficeText(
      docx(["Chapitre 1", "Les chloroplastes captent la lumière."]),
      "docx"
    )
    expect(text).toBe("Chapitre 1\nLes chloroplastes captent la lumière.")
  })

  it("numbers PowerPoint slides in numeric order", () => {
    const slides = Array.from({ length: 11 }, (_, i) => [`Point ${i + 1}`])
    const text = extractOfficeText(pptx(slides), "pptx")
    const order = [...text.matchAll(/^Slide (\d+)$/gm)].map((m) => Number(m[1]))
    expect(order).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    expect(text).toContain("Slide 10\nPoint 10")
  })

  it("reads OpenDocument paragraphs", () => {
    expect(extractOfficeText(odf(["La mitose", "La prophase condense les chromosomes."]), "odt")).toBe(
      "La mitose\nLa prophase condense les chromosomes."
    )
  })

  it("reads EPUB chapters and decodes XML entities", () => {
    const text = extractOfficeText(
      epub({
        "ch1.xhtml": "L&#39;eau &amp; le glucose",
        "ch2.xhtml": "Deuxième chapitre",
      }),
      "epub"
    )
    expect(text).toContain("L'eau & le glucose")
    expect(text).toContain("Deuxième chapitre")
  })

  it("rejects a file that is not a ZIP archive", () => {
    expect(() => extractOfficeText(enc("just plain text"), "docx")).toThrow(OfficeError)
    try {
      extractOfficeText(enc("just plain text"), "docx")
    } catch (err) {
      expect((err as OfficeError).reason).toBe("not-zip")
    }
  })

  it("rejects a truncated archive instead of throwing a raw error", () => {
    const bytes = docx(["Un paragraphe assez long pour passer le minimum."])
    const truncated = bytes.slice(0, Math.floor(bytes.length / 2))
    expect(() => extractOfficeText(truncated, "docx")).toThrow(OfficeError)
  })

  it("refuses an archive that would decompress past the cap", () => {
    const bytes = docx(["x".repeat(5_000)])
    try {
      extractOfficeText(bytes, "docx", { ...DEFAULT_LIMITS, maxBytes: 1_000 })
      throw new Error("should have thrown")
    } catch (err) {
      expect((err as OfficeError).reason).toBe("too-big")
    }
  })

  it("refuses an archive with too many entries", () => {
    const bytes = zipSync(
      Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`f${i}.xml`, enc("<a/>")]))
    )
    try {
      extractOfficeText(bytes, "epub", { ...DEFAULT_LIMITS, maxEntries: 10 })
      throw new Error("should have thrown")
    } catch (err) {
      expect((err as OfficeError).reason).toBe("too-big")
    }
  })

  it("reports a document with no usable text", () => {
    try {
      extractOfficeText(docx(["", " "]), "docx")
      throw new Error("should have thrown")
    } catch (err) {
      expect((err as OfficeError).reason).toBe("no-text")
    }
  })
})

describe("decodeText", () => {
  it("keeps UTF-8 accents intact", () => {
    expect(decodeText(enc("La métaphase aligne les chromosomes."))).toBe(
      "La métaphase aligne les chromosomes."
    )
  })

  it("falls back to Windows-1252 when the bytes are not UTF-8", () => {
    const latin1 = new Uint8Array([
      ...enc("La m"), 0xe9, ...enc("taphase"),
    ])
    expect(decodeText(latin1)).toBe("La métaphase")
  })
})
