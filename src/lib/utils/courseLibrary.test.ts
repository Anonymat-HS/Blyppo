import { describe, expect, it } from "vitest"
import {
  MAX_TAGS,
  addTag,
  collectTags,
  commonTags,
  filterCourses,
  normalizeTag,
  removeTag,
  sortCourses,
} from "./courseLibrary"

const course = (titre: string, tags: string[], pinned = false, created_at = "2026-01-01") => ({
  titre,
  tags,
  pinned,
  created_at,
})

describe("normalizeTag", () => {
  it("lowercases, trims and collapses spaces", () => {
    expect(normalizeTag("  Droit   Public ")).toBe("droit public")
  })

  it("returns an empty string for a blank tag", () => {
    expect(normalizeTag("   ")).toBe("")
  })

  it("caps the length", () => {
    expect(normalizeTag("a".repeat(40))).toHaveLength(24)
  })
})

describe("addTag", () => {
  it("adds a normalized tag in sorted order", () => {
    expect(addTag(["maths"], "  Droit ")).toEqual(["droit", "maths"])
  })

  it("ignores duplicates, blanks and the cap", () => {
    expect(addTag(["maths"], "Maths")).toEqual(["maths"])
    expect(addTag(["maths"], " ")).toEqual(["maths"])
    const full = Array.from({ length: MAX_TAGS }, (_, i) => `t${i}`)
    expect(addTag(full, "extra")).toEqual(full)
  })
})

describe("removeTag", () => {
  it("removes only the given tag", () => {
    expect(removeTag(["a", "b"], "a")).toEqual(["b"])
  })
})

describe("collectTags and commonTags", () => {
  const courses = [course("A", ["droit", "s3"]), course("B", ["droit"])]

  it("collects every distinct tag once", () => {
    expect(collectTags(courses)).toEqual(["droit", "s3"])
  })

  it("keeps only tags shared by all courses", () => {
    expect(commonTags(courses)).toEqual(["droit"])
    expect(commonTags([])).toEqual([])
  })
})

describe("filterCourses", () => {
  const courses = [course("Droit public", ["droit", "s3"]), course("Maths", ["maths"])]

  it("matches the search and every selected tag", () => {
    expect(filterCourses(courses, "droit", [])).toHaveLength(1)
    expect(filterCourses(courses, "", ["droit", "s3"])).toHaveLength(1)
    expect(filterCourses(courses, "", ["droit", "maths"])).toHaveLength(0)
  })

  it("matches everything without query or tags", () => {
    expect(filterCourses(courses, "  ", [])).toHaveLength(2)
  })
})

describe("sortCourses", () => {
  it("puts pinned courses first in both orders", () => {
    const courses = [
      course("B", [], false, "2026-02-01"),
      course("A", [], true, "2026-01-01"),
    ]
    expect(sortCourses(courses, "recent").map((c) => c.titre)).toEqual(["A", "B"])
    expect(sortCourses(courses, "name").map((c) => c.titre)).toEqual(["A", "B"])
  })

  it("sorts by date or name inside each group", () => {
    const courses = [
      course("Zeta", [], false, "2026-03-01"),
      course("Alpha", [], false, "2026-02-01"),
    ]
    expect(sortCourses(courses, "recent").map((c) => c.titre)).toEqual(["Zeta", "Alpha"])
    expect(sortCourses(courses, "name").map((c) => c.titre)).toEqual(["Alpha", "Zeta"])
  })

  it("does not mutate the input", () => {
    const courses = [course("B", [], false, "2026-02-01"), course("A", [], false, "2026-03-01")]
    sortCourses(courses, "recent")
    expect(courses.map((c) => c.titre)).toEqual(["B", "A"])
  })
})
