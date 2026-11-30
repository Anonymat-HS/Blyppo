import { describe, expect, it } from "vitest"
import { filterNotes, noteSnippet, sortNotes } from "./notes"
import type { Note } from "@/lib/notes/db"

function note(id: string, title: string, updatedAt: number): Note {
  return { id, userId: "u1", title, html: "<p>body</p>", createdAt: 0, updatedAt }
}

describe("sortNotes", () => {
  it("puts the most recently edited note first", () => {
    const sorted = sortNotes([note("a", "Older", 1), note("b", "Newer", 3), note("c", "Middle", 2)])
    expect(sorted.map((n) => n.id)).toEqual(["b", "c", "a"])
  })

  it("does not mutate the list it was given", () => {
    const notes = [note("a", "A", 1), note("b", "B", 2)]
    sortNotes(notes)
    expect(notes.map((n) => n.id)).toEqual(["a", "b"])
  })
})

describe("filterNotes", () => {
  const notes = [note("a", "Photosynthèse", 1), note("b", "Chapter 2", 2)]

  it("matches the title, ignoring case and surrounding spaces", () => {
    expect(filterNotes(notes, "  PHOTO ").map((n) => n.id)).toEqual(["a"])
    expect(filterNotes(notes, "chapter").map((n) => n.id)).toEqual(["b"])
  })

  it("returns everything for an empty search", () => {
    expect(filterNotes(notes, "   ")).toHaveLength(2)
    expect(filterNotes(notes, "")).toHaveLength(2)
  })

  it("returns nothing when no title matches", () => {
    expect(filterNotes(notes, "zzz")).toEqual([])
  })
})

describe("noteSnippet", () => {
  it("turns block markup into readable text", () => {
    expect(noteSnippet("<h1>Title</h1><p>One <b>bold</b> word</p><ul><li>A</li><li>B</li></ul>")).toBe(
      "Title One bold word A B"
    )
  })

  it("decodes the entities the editor emits", () => {
    expect(noteSnippet("<p>Tom &amp; Jerry&nbsp;!</p>")).toBe("Tom & Jerry !")
  })

  it("stops at the maximum length instead of returning a wall of text", () => {
    const snippet = noteSnippet(`<p>${"a".repeat(300)}</p>`, 20)
    expect(snippet).toBe(`${"a".repeat(20)}…`)
  })

  it("returns an empty string for an empty note", () => {
    expect(noteSnippet("<p><br></p>")).toBe("")
  })
})
