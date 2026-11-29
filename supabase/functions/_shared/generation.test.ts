import { describe, expect, it } from "vitest"
import { HttpError } from "./http"
import { loadCourseImages } from "./generation"

type SupabaseClient = Parameters<typeof loadCourseImages>[0]

function fakeClient(course: { id: string } | null) {
  const filters: { column: string; value: unknown }[] = []
  const client = {
    from(table: string) {
      if (table === "courses") {
        return {
          select: () => ({
            eq: (column: string, value: unknown) => {
              filters.push({ column, value })
              return {
                eq: (nextColumn: string, nextValue: unknown) => {
                  filters.push({ column: nextColumn, value: nextValue })
                  return { maybeSingle: async () => ({ data: course, error: null }) }
                },
              }
            },
          }),
        }
      }
      return {
        select: () => ({
          eq: () => ({ order: () => ({ limit: async () => ({ data: [], error: null }) }) }),
        }),
      }
    },
  } as unknown as SupabaseClient
  return { client, filters }
}

describe("loadCourseImages", () => {
  it("refuses a course that does not belong to the caller", async () => {
    const { client, filters } = fakeClient(null)
    await expect(loadCourseImages(client, "alice", "bob-course")).rejects.toThrow(HttpError)
    expect(filters).toContainEqual({ column: "user_id", value: "alice" })
  })

  it("loads images for the owner", async () => {
    const { client } = fakeClient({ id: "course-1" })
    expect(await loadCourseImages(client, "alice", "course-1")).toEqual([])
  })
})
