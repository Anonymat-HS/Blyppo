import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
  ArrowLeft,
  Bold,
  CheckSquare,
  Download,
  FileText,
  Heading1,
  Heading2,
  Italic,
  List,
  ListOrdered,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import ErrorState from "@/components/ui/ErrorState"
import { useAuth } from "@/lib/supabase/auth"
import { useT } from "@/lib/i18n"
import type { Note } from "@/lib/notes/db"
import { deleteNote, listNotes, newNoteId, saveNote } from "@/lib/notes/db"
import { filterNotes, noteSnippet, sanitizeNoteHtml, sortNotes } from "@/lib/utils/notes"

const UNTITLED = "Untitled note"

export default function Notes() {
  const { user } = useAuth()
  const { t } = useT()
  const userId = user?.id ?? "local"

  const [notes, setNotes] = useState<Note[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState("")
  const [active, setActive] = useState<Note | null>(null)
  const [title, setTitle] = useState("")
  const [status, setStatus] = useState<"saved" | "saving" | "error">("saved")

  const editorRef = useRef<HTMLDivElement>(null)
  const dirtyRef = useRef(false)
  const timerRef = useRef<number | undefined>(undefined)
  // Mirror of the latest draft so the unmount flush can save it without re-running.
  const draftRef = useRef<Note | null>(null)
  const titleRef = useRef("")
  const htmlRef = useRef("")

  const load = useCallback(async () => {
    setError(null)
    try {
      const rows = await listNotes(userId)
      setNotes(sortNotes(rows))
    } catch (err) {
      setNotes([])
      setError(err instanceof Error ? err.message : "Could not read notes from this device.")
    }
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])

  const persist = useCallback(async () => {
    const draft = draftRef.current
    if (!draft || !dirtyRef.current) return
    dirtyRef.current = false
    setStatus("saving")
    const now = Date.now()
    const next: Note = {
      ...draft,
      title: titleRef.current.trim(),
      html: sanitizeNoteHtml(htmlRef.current),
      updatedAt: now,
    }
    try {
      await saveNote(next)
      draftRef.current = next
      setNotes((prev) => prev ? sortNotes(prev.map((n) => (n.id === next.id ? next : n))) : prev)
      setStatus("saved")
    } catch {
      dirtyRef.current = true
      setStatus("error")
    }
  }, [])

  // Flush whatever is pending when the screen closes, the tab is hidden, or
  // the user navigates away: autosave must not lose the last keystrokes.
  useEffect(() => {
    const flush = () => {
      window.clearTimeout(timerRef.current)
      void persist()
    }
    const onVisibility = () => {
      if (document.hidden) flush()
    }
    window.addEventListener("beforeunload", flush)
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      flush()
      window.removeEventListener("beforeunload", flush)
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [persist])

  const schedule = useCallback(() => {
    dirtyRef.current = true
    setStatus("saving")
    window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => void persist(), 700)
  }, [persist])

  const openNote = (note: Note) => {
    draftRef.current = note
    titleRef.current = note.title
    htmlRef.current = note.html
    dirtyRef.current = false
    setTitle(note.title)
    setStatus("saved")
    setActive(note)
  }

  const newNote = () => {
    const now = Date.now()
    const note: Note = {
      id: newNoteId(),
      userId,
      title: "",
      html: "",
      createdAt: now,
      updatedAt: now,
    }
    draftRef.current = note
    titleRef.current = ""
    htmlRef.current = ""
    dirtyRef.current = false
    setTitle("")
    setStatus("saved")
    setActive(note)
  }

  const closeEditor = async () => {
    await persist()
    setActive(null)
    draftRef.current = null
    void load()
  }

  const removeNote = async (note: Note) => {
    if (!window.confirm(t("Delete this note? This cannot be undone."))) return
    try {
      await deleteNote(note.id)
      setNotes((prev) => prev ? prev.filter((n) => n.id !== note.id) : prev)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete this note.")
    }
  }

  const exportPdf = () => {
    void persist()
    window.print()
  }

  const filtered = useMemo(
    () => (notes ? filterNotes(sortNotes(notes), query) : []),
    [notes, query]
  )

  const exec = (command: string, value?: string) => {
    document.execCommand(command, false, value)
    editorRef.current?.focus()
    htmlRef.current = editorRef.current?.innerHTML ?? htmlRef.current
    schedule()
  }

  const insertChecklist = () => {
    document.execCommand(
      "insertHTML",
      false,
      '<ul class="note-checklist"><li data-checked="false"><span class="note-check" contenteditable="false">☐</span> </li></ul>'
    )
    editorRef.current?.focus()
    htmlRef.current = editorRef.current?.innerHTML ?? htmlRef.current
    schedule()
  }

  // Toggle a checklist box without moving the caret.
  useEffect(() => {
    const el = editorRef.current
    if (!el) return
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.classList.contains("note-check")) {
        const li = target.parentElement
        if (!li) return
        const checked = li.getAttribute("data-checked") === "true"
        li.setAttribute("data-checked", checked ? "false" : "true")
        target.textContent = checked ? "☐" : "☑"
        htmlRef.current = el.innerHTML
        schedule()
      }
    }
    el.addEventListener("click", onClick)
    return () => el.removeEventListener("click", onClick)
  }, [active, schedule])

  // -------- List view --------
  if (!active) {
    return (
      <div className="p-6 md:p-8 max-w-3xl mx-auto">
        <div className="flex items-center justify-between gap-3 mb-1.5 flex-wrap">
          <h1 className="text-2xl md:text-3xl font-black text-white">{t("Notes")}</h1>
          <button
            type="button"
            onClick={newNote}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#7C5CFF] hover:bg-[#8B6BFF] transition-colors duration-150 min-h-[44px]"
          >
            <Plus size={16} aria-hidden="true" />
            {t("New note")}
          </button>
        </div>
        <p className="text-xs mb-6" style={{ color: "rgba(255,255,255,0.55)" }}>
          {t("Kept on this device only. No cloud sync.")}
        </p>

        {notes === null && (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-20 rounded-2xl animate-pulse"
                style={{ background: "rgba(255,255,255,0.04)" }}
              />
            ))}
          </div>
        )}

        {error && <ErrorState message={error} onRetry={() => void load()} />}

        {notes && notes.length > 0 && (
          <>
            <label className="relative block mb-4">
              <span className="sr-only">{t("Search by title")}</span>
              <Search
                size={16}
                aria-hidden="true"
                className="absolute left-3.5 top-1/2 -translate-y-1/2"
                style={{ color: "rgba(255,255,255,0.4)" }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("Search by title")}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white outline-none bg-[rgba(255,255,255,0.05)] border border-[rgba(255,255,255,0.1)] focus:border-[rgba(124,92,255,0.5)]"
              />
            </label>

            {filtered.length === 0 ? (
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.55)" }}>
                {t("No note matches this search.")}
              </p>
            ) : (
              <ul className="space-y-2">
                {filtered.map((note) => (
                  <li key={note.id}>
                    <div
                      className="flex items-stretch rounded-2xl overflow-hidden"
                      style={{
                        background: "rgba(255,255,255,0.03)",
                        border: "1px solid rgba(255,255,255,0.07)",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => openNote(note)}
                        className="flex-1 text-left p-4 min-w-0"
                      >
                        <p className="font-semibold text-white truncate">
                          {note.title.trim() || t(UNTITLED)}
                        </p>
                        <p className="text-xs mt-1 line-clamp-2" style={{ color: "rgba(255,255,255,0.55)" }}>
                          {noteSnippet(note.html) || t("Empty note")}
                        </p>
                        <p className="text-[11px] mt-1.5" style={{ color: "rgba(255,255,255,0.35)" }}>
                          {new Date(note.updatedAt).toLocaleDateString()}
                        </p>
                      </button>
                      <button
                        type="button"
                        aria-label={t("Delete note")}
                        onClick={() => void removeNote(note)}
                        className="px-3 flex items-center justify-center transition-colors hover:text-white"
                        style={{ color: "rgba(255,255,255,0.4)" }}
                      >
                        <Trash2 size={16} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {notes && notes.length === 0 && !error && (
          <div
            className="p-10 rounded-2xl text-center"
            style={{
              background: "rgba(124,92,255,0.05)",
              border: "1px dashed rgba(124,92,255,0.25)",
            }}
          >
            <FileText size={40} className="mx-auto mb-3" style={{ color: "rgba(124,92,255,0.4)" }} />
            <p className="font-bold text-sm text-white mb-1">{t("No notes yet")}</p>
            <p className="text-xs mb-4" style={{ color: "rgba(255,255,255,0.55)" }}>
              {t("Write your first note. It stays on this device, even offline.")}
            </p>
            <button
              type="button"
              onClick={newNote}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#7C5CFF] hover:bg-[#8B6BFF] transition-colors duration-150 min-h-[44px]"
            >
              <Plus size={16} aria-hidden="true" />
              {t("New note")}
            </button>
          </div>
        )}

        <p className="mt-8 text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>
          {t("Notes are stored in this browser. Clearing browser data deletes them.")}
        </p>
      </div>
    )
  }

  // -------- Editor view --------
  return (
    <div className="note-print p-6 md:p-8 max-w-3xl mx-auto">
      {/* Print-only title: inputs do not print cleanly. */}
      <h1 className="hidden print:block text-2xl font-black mb-4">{title.trim() || t(UNTITLED)}</h1>

      <div className="no-print flex items-center gap-2 mb-4 flex-wrap">
        <button
          type="button"
          onClick={() => void closeEditor()}
          aria-label={t("Back")}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors min-h-[44px]"
          style={{ color: "rgba(255,255,255,0.7)", background: "rgba(255,255,255,0.05)" }}
        >
          <ArrowLeft size={16} aria-hidden="true" />
          {t("Back")}
        </button>
        <span className="text-xs ml-auto" style={{ color: "rgba(255,255,255,0.45)" }} aria-live="polite">
          {status === "saving" && t("Saving…")}
          {status === "saved" && t("Saved on this device")}
          {status === "error" && t("Could not save on this device. Check your storage space.")}
        </span>
        <button
          type="button"
          onClick={exportPdf}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors min-h-[44px]"
          style={{ color: "rgba(255,255,255,0.7)", background: "rgba(255,255,255,0.05)" }}
        >
          <Download size={16} aria-hidden="true" />
          {t("Export as PDF")}
        </button>
        <button
          type="button"
          aria-label={t("Delete note")}
          onClick={() => void removeNote(active)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold min-h-[44px]"
          style={{ color: "#F87171", background: "rgba(239,68,68,0.08)" }}
        >
          <Trash2 size={16} aria-hidden="true" />
        </button>
      </div>

      <input
        type="text"
        value={title}
        onChange={(e) => {
          setTitle(e.target.value)
          titleRef.current = e.target.value
          schedule()
        }}
        placeholder={t("Untitled note")}
        aria-label={t("Title")}
        className="no-print w-full mb-3 px-1 py-2 text-2xl font-black text-white bg-transparent outline-none border-b"
        style={{ borderColor: "rgba(255,255,255,0.08)" }}
      />

      <div
        className="no-print flex flex-wrap gap-1 mb-3 p-1 rounded-xl"
        style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        {/* eslint-disable-next-line react-hooks/refs */}
        {[
          { icon: Heading1, title: t("Heading 1"), action: () => exec("formatBlock", "<h1>") },
          { icon: Heading2, title: t("Heading 2"), action: () => exec("formatBlock", "<h2>") },
          { icon: Bold, title: t("Bold"), action: () => exec("bold") },
          { icon: Italic, title: t("Italic"), action: () => exec("italic") },
          { icon: List, title: t("Bullet list"), action: () => exec("insertUnorderedList") },
          { icon: ListOrdered, title: t("Numbered list"), action: () => exec("insertOrderedList") },
          { icon: CheckSquare, title: t("Checklist"), action: insertChecklist },
        ].map(({ icon: Icon, title: tip, action }) => (
          <button
            key={tip}
            type="button"
            title={tip}
            aria-label={tip}
            onClick={action}
            className="p-2.5 rounded-lg transition-colors hover:bg-white/10 min-h-[44px] min-w-[44px] flex items-center justify-center"
            style={{ color: "rgba(255,255,255,0.7)" }}
          >
            <Icon size={16} aria-hidden="true" />
          </button>
        ))}
      </div>

      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        spellCheck
        onInput={(e) => {
          htmlRef.current = (e.target as HTMLDivElement).innerHTML
          schedule()
        }}
        className="note-body min-h-[45vh] p-3 rounded-xl outline-none text-white"
        style={{
          background: "rgba(255,255,255,0.03)",
          border: "1px solid rgba(255,255,255,0.07)",
        }}
        dangerouslySetInnerHTML={{ __html: active.html }}
        role="textbox"
        aria-label={t("Note body")}
      />

      <p className="no-print mt-3 text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>
        {t("Saved on this device. No account needed.")}
      </p>
    </div>
  )
}
