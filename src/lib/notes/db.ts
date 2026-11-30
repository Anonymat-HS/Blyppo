/**
 * Notes live in IndexedDB on this device: no table, no server call, so they
 * keep working with no network. Scoped by user id so two accounts on the same
 * browser never see each other's notes.
 */

export interface Note {
  id: string
  userId: string
  title: string
  /** Sanitised HTML produced by the editor. */
  html: string
  createdAt: number
  updatedAt: number
}

const DB_NAME = "blyppo-notes"
const STORE = "notes"
const USER_INDEX = "userId"

let opening: Promise<IDBDatabase> | null = null

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error("Local storage request failed"))
  })
}

/** One connection for the whole session; reset after a failure so retry works. */
function openDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === "undefined") {
    return Promise.reject(new Error("This browser has no local database"))
  }
  if (!opening) {
    opening = new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open(DB_NAME, 1)
      open.onupgradeneeded = () => {
        const db = open.result
        if (!db.objectStoreNames.contains(STORE)) {
          db.createObjectStore(STORE, { keyPath: "id" }).createIndex(USER_INDEX, USER_INDEX)
        }
      }
      open.onsuccess = () => resolve(open.result)
      open.onerror = () => reject(open.error ?? new Error("Local storage could not be opened"))
      open.onblocked = () => reject(new Error("Local storage is blocked by another tab"))
    }).catch((err: unknown) => {
      opening = null
      throw err
    })
  }
  return opening
}

export async function listNotes(userId: string): Promise<Note[]> {
  const db = await openDb()
  const index = db.transaction(STORE, "readonly").objectStore(STORE).index(USER_INDEX)
  return request(index.getAll(userId) as IDBRequest<Note[]>)
}

export async function saveNote(note: Note): Promise<void> {
  const db = await openDb()
  await request(db.transaction(STORE, "readwrite").objectStore(STORE).put(note))
}

export async function deleteNote(id: string): Promise<void> {
  const db = await openDb()
  await request(db.transaction(STORE, "readwrite").objectStore(STORE).delete(id))
}

/** crypto.randomUUID is missing on Chrome before 92 (old Android phones). */
export function newNoteId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
