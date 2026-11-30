export interface Course {
  id: string;
  user_id: string;
  titre: string;
  texte_extrait: string;
  tags: string[];
  pinned: boolean;
  created_at: string;
}

/** A course without its (potentially very large) extracted text. */
export type CourseSummary = Pick<Course, "id" | "titre" | "tags" | "pinned" | "created_at">;

export interface CourseWithCounts extends CourseSummary {
  quiz_count: number;
  flashcard_count: number;
}

export interface QuizItem {
  id: string;
  course_id: string;
  question: string;
  options: string[];
  bonne_reponse: string;
  explication: string | null;
  created_at: string;
}

/** single | multiple | true_false | short | cloze | order (see migration 007). */
export type QuestionType = "single" | "multiple" | "true_false" | "short" | "cloze" | "order";

/** A question as played in a quiz. `type`, `answers` and `passage` are absent on older rows. */
export interface QuizQuestion
  extends Pick<QuizItem, "id" | "question" | "options" | "bonne_reponse" | "explication"> {
  course_id?: string;
  type?: QuestionType;
  /** Right options / accepted spellings / items in the right order, depending on the type */
  answers?: string[] | null;
  /** Text the question is about, shared by the questions of the same passage */
  passage?: { id: string; text: string } | null;
  /** Figure the question is about, stored base64 with its MIME type (migration 008) */
  image?: { id: string; mime: string; data: string } | null;
}

export interface Flashcard {
  id: string;
  course_id: string;
  recto: string;
  verso: string;
  created_at: string;
}

export type FlashcardReviewCard = Pick<Flashcard, "id" | "recto" | "verso">;

/** Limits attached to a plan row (`plans` table). */
export interface PlanLimits {
  id: string;
  max_file_mb: number;
  daily_courses: number;
  max_questions: number;
  max_cards: number;
}

export interface UserProgress {
  id: string;
  user_id: string;
  quiz_id: string;
  correct: boolean | null;
  tentatives: number;
  last_reviewed: string;
}

export interface FlashcardProgress {
  id: string;
  user_id: string;
  flashcard_id: string;
  niveau: "nouveau" | "difficile" | "bien" | "facile";
  last_reviewed: string;
  next_review: string | null;
  intervalle_jours: number;
}

export interface QuizAttempt {
  id: string;
  course_id: string;
  score: number;
  total: number;
  created_at: string;
}

export interface StudyEvent {
  kind: "quiz_answer" | "flashcard_review";
  created_at: string;
}

export interface QuizOptions {
  numberOfQuestions?: number;
}

export interface FlashcardOptions {
  numberOfCards?: number;
}
