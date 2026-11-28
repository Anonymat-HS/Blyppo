import { unzipSync } from "https://esm.sh/fflate@0.8.3"

/** Word, PowerPoint, OpenDocument and EPUB are all ZIP archives of XML. */
export type OfficeFormat = "docx" | "pptx" | "odt" | "odp" | "epub"

export type OfficeErrorReason = "not-zip" | "too-big" | "corrupt" | "no-text"

export class OfficeError extends Error {
  constructor(readonly reason: OfficeErrorReason) {
    super(reason)
    this.name = "OfficeError"
  }
}

export const OFFICE_EXTENSIONS = ["docx", "pptx", "odt", "odp", "epub"] as const

/** A zip bomb is a few KB that expands to gigabytes: refuse before decompressing. */
export interface OfficeLimits {
  maxBytes: number
  maxEntries: number
}

export const DEFAULT_LIMITS: OfficeLimits = {
  maxBytes: 40 * 1024 * 1024,
  maxEntries: 2000,
}

/** Below this, the document has no usable course text (a cover page, an empty file). */
const MIN_TEXT_CHARS = 20

export function officeFormat(fileName: string): OfficeFormat | null {
  const ext = fileName.toLowerCase().match(/\.([a-z0-9]+)$/)?.[1]
  return OFFICE_EXTENSIONS.includes(ext as OfficeFormat) ? (ext as OfficeFormat) : null
}

/** Text files are usually UTF-8, but older Windows editors still save Windows-1252. */
export function decodeText(bytes: Uint8Array): string {
  const utf8 = new TextDecoder("utf-8").decode(bytes)
  return utf8.includes("\uFFFD") ? new TextDecoder("windows-1252").decode(bytes) : utf8
}

function isZip(bytes: Uint8Array): boolean {
  return bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b
}

function readEntries(
  bytes: Uint8Array,
  wanted: (name: string) => boolean,
  limits: OfficeLimits
): Record<string, Uint8Array> {
  if (!isZip(bytes)) throw new OfficeError("not-zip")

  // First pass: only read the central directory, so nothing is decompressed yet.
  let total = 0
  let count = 0
  try {
    unzipSync(bytes, {
      filter: (file) => {
        total += file.originalSize
        count++
        return false
      },
    })
  } catch {
    throw new OfficeError("corrupt")
  }
  if (count > limits.maxEntries || total > limits.maxBytes) throw new OfficeError("too-big")

  try {
    return unzipSync(bytes, { filter: (file) => wanted(file.name) })
  } catch {
    throw new OfficeError("corrupt")
  }
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
}

function decodeEntities(text: string): string {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code: string) => {
    if (code[0] === "#") {
      const point =
        code[1] === "x" || code[1] === "X"
          ? parseInt(code.slice(2), 16)
          : parseInt(code.slice(1), 10)
      return Number.isFinite(point) ? String.fromCodePoint(point) : match
    }
    return ENTITIES[code.toLowerCase()] ?? match
  })
}

/** Text of an XML fragment: tags dropped, entities decoded, whitespace collapsed. */
function plain(xml: string): string {
  return decodeEntities(xml.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim()
}

function textOf(entries: Record<string, Uint8Array>, name: string): string {
  return new TextDecoder().decode(entries[name] ?? new Uint8Array())
}

function runs(block: string, tag: "w:t" | "a:t"): string {
  const found =
    tag === "w:t"
      ? block.match(/<w:t[^>]*>([\s\S]*?)<\/w:t>/g) ?? []
      : block.match(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g) ?? []
  return found.map((run) => run.replace(/<[^>]*>/g, "")).join("")
}

function docxText(entries: Record<string, Uint8Array>): string {
  const xml = textOf(entries, "word/document.xml")
  const paragraphs = xml.match(/<w:p[ >][\s\S]*?<\/w:p>/g) ?? []
  return paragraphs
    .map((p) => plain(runs(p.replace(/<w:tab\/>/g, " "), "w:t")))
    .filter(Boolean)
    .join("\n")
}

function slideNumber(name: string): number {
  return Number(name.match(/slide(\d+)\.xml$/)?.[1] ?? 0)
}

function pptxText(entries: Record<string, Uint8Array>): string {
  return Object.keys(entries)
    .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
    .sort((a, b) => slideNumber(a) - slideNumber(b))
    .map((name) => {
      const xml = textOf(entries, name)
      const paragraphs = (xml.match(/<a:p>[\s\S]*?<\/a:p>/g) ?? [])
        .map((p) => plain(runs(p, "a:t")))
        .filter(Boolean)
      // A slide with no text is a picture: nothing to quiz on.
      return paragraphs.length ? `Slide ${slideNumber(name)}\n${paragraphs.join("\n")}` : ""
    })
    .filter(Boolean)
    .join("\n\n")
}

function odfText(entries: Record<string, Uint8Array>): string {
  const xml = textOf(entries, "content.xml")
  const blocks = xml.match(/<text:(?:p|h)[ >][\s\S]*?<\/text:(?:p|h)>/g) ?? []
  return blocks.map(plain).filter(Boolean).join("\n")
}

function epubText(entries: Record<string, Uint8Array>): string {
  // shortcut: documents are read in path order, not in the EPUB spine order;
  // fine for chapters named chapter1, chapter2… — revisit if a book comes out shuffled.
  return Object.keys(entries)
    .filter((name) => /\.x?html?$/i.test(name))
    .sort()
    .map((name) => {
      const html = textOf(entries, name)
        .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
        .replace(/<\/(p|h[1-6]|li|div|tr|section|blockquote)>/gi, "\n")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]*>/g, "")
      return decodeEntities(html)
        .split("\n")
        .map((line) => line.replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join("\n")
    })
    .filter(Boolean)
    .join("\n\n")
}

const WANTED: Record<OfficeFormat, (name: string) => boolean> = {
  docx: (name) => name === "word/document.xml",
  pptx: (name) => /^ppt\/slides\/slide\d+\.xml$/.test(name),
  odt: (name) => name === "content.xml",
  odp: (name) => name === "content.xml",
  epub: (name) => /\.x?html?$/i.test(name),
}

/** Extracted course text. Throws an `OfficeError` with a machine-readable reason. */
export function extractOfficeText(
  bytes: Uint8Array,
  format: OfficeFormat,
  limits: OfficeLimits = DEFAULT_LIMITS
): string {
  const entries = readEntries(bytes, WANTED[format], limits)

  const text =
    format === "docx"
      ? docxText(entries)
      : format === "pptx"
        ? pptxText(entries)
        : format === "epub"
          ? epubText(entries)
          : odfText(entries)

  const cleaned = text
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()

  if (cleaned.length < MIN_TEXT_CHARS) throw new OfficeError("no-text")
  return cleaned
}
