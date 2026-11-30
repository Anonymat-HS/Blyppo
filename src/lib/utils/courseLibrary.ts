import type { CourseSummary } from "@/lib/types"

/** Max tags per course; mirrors the courses_tags_check constraint. */
export const MAX_TAGS = 10

/** Lowercase, trimmed, single-spaced tag. Empty string when unusable. */
export function normalizeTag(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 24)
}

export function addTag(tags: string[], raw: string): string[] {
  const tag = normalizeTag(raw)
  if (!tag || tags.includes(tag) || tags.length >= MAX_TAGS) return tags
  return [...tags, tag].sort()
}

export function removeTag(tags: string[], tag: string): string[] {
  return tags.filter((t) => t !== tag)
}

/** Every tag used by the courses, sorted, for the filter chips. */
export function collectTags(courses: Pick<CourseSummary, "tags">[]): string[] {
  return [...new Set(courses.flatMap((c) => c.tags))].sort()
}

/** Tags shared by every given course, for bulk removal. */
export function commonTags(courses: Pick<CourseSummary, "tags">[]): string[] {
  if (courses.length === 0) return []
  return courses[0].tags.filter((tag) => courses.every((c) => c.tags.includes(tag))).sort()
}

export function filterCourses<T extends Pick<CourseSummary, "titre" | "tags">>(
  courses: T[],
  query: string,
  tags: string[]
): T[] {
  const search = query.trim().toLowerCase()
  return courses.filter(
    (c) => c.titre.toLowerCase().includes(search) && tags.every((tag) => c.tags.includes(tag))
  )
}

/** Pinned courses first, then the chosen order. */
export function sortCourses<
  T extends Pick<CourseSummary, "titre" | "created_at" | "pinned">,
>(courses: T[], sort: "recent" | "name"): T[] {
  return [...courses].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
    return sort === "name"
      ? a.titre.localeCompare(b.titre)
      : b.created_at.localeCompare(a.created_at)
  })
}
