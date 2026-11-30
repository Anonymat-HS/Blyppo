import { supabase } from "@/lib/supabase/client"
import { retryQuery } from "./retry"
import type { CourseSummary } from "@/lib/types"

const COURSE_FIELDS = "id, titre, tags, pinned, created_at"

export async function fetchCourses(userId?: string): Promise<CourseSummary[]> {
  const base = supabase
    .from("courses")
    .select(COURSE_FIELDS)
    .order("created_at", { ascending: false })
  const query = userId ? base.eq("user_id", userId) : base
  return retryQuery<CourseSummary>(query)
}

export async function fetchRecentCourses(limit = 5): Promise<CourseSummary[]> {
  return retryQuery<CourseSummary>(
    supabase
      .from("courses")
      .select(COURSE_FIELDS)
      .order("created_at", { ascending: false })
      .limit(limit)
  )
}

/** Deletes a course with its questions, cards and progress (database cascade). */
export async function deleteCourse(courseId: string): Promise<void> {
  const { error } = await supabase.from("courses").delete().eq("id", courseId)
  if (error) throw new Error(error.message)
}

export async function deleteCourses(courseIds: string[]): Promise<void> {
  if (courseIds.length === 0) return
  const { error } = await supabase.from("courses").delete().in("id", courseIds)
  if (error) throw new Error(error.message)
}

export async function setCourseTags(courseId: string, tags: string[]): Promise<void> {
  const { error } = await supabase.from("courses").update({ tags }).eq("id", courseId)
  if (error) throw new Error(error.message)
}

export async function setCoursePinned(courseId: string, pinned: boolean): Promise<void> {
  const { error } = await supabase.from("courses").update({ pinned }).eq("id", courseId)
  if (error) throw new Error(error.message)
}
