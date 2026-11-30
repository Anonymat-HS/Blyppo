import type { Note } from "@/lib/notes/db"

/** Most recently edited first: the note list order students expect. */
export function sortNotes(notes: Note[]): Note[] {
  return [...notes].sort((a, b) => b.updatedAt - a.updatedAt)
}

/** Title search, case and accent insensitive enough for phone typing. */
export function filterNotes(notes: Note[], query: string): Note[] {
  const q = query.trim().toLowerCase()
  return q ? notes.filter((note) => note.title.toLowerCase().includes(q)) : notes
}

const ENTITIES: Record<string, string> = {
  "&nbsp;": " ",
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
}

/** Plain-text teaser of the note body, for the list. */
export function noteSnippet(html: string, max = 120): string {
  const text = html
    .replace(/<(br|\/p|\/li|\/h[1-6]|\/ul|\/ol|\/div)[^>]*>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&(nbsp|amp|lt|gt|quot|#39);/g, (entity) => ENTITIES[entity] ?? entity)
    .replace(/\s+/g, " ")
    .trim()
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text
}

/**
 * Pasting from a web page can carry scripts and event handlers; only the
 * formatting the editor produces is worth keeping. Needs a DOM (browser only).
 */
export function sanitizeNoteHtml(html: string): string {
  const doc = new DOMParser().parseFromString(html, "text/html")
  doc.body
    .querySelectorAll("script, style, iframe, object, embed, link, meta, form, input")
    .forEach((el) => el.remove())
  doc.body.querySelectorAll("*").forEach((el) => {
    for (const attr of [...el.attributes]) {
      const value = attr.value.replace(/\s+/g, "").toLowerCase()
      if (/^on/i.test(attr.name) || value.startsWith("javascript:")) el.removeAttribute(attr.name)
    }
  })
  return doc.body.innerHTML
}
