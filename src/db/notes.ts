import { STORES, getAllFromIndex, withStore } from './database'
import type { Note, NoteInput } from './types'

function createId(): string {
  return crypto.randomUUID()
}

export async function listNotesForUser(userId: string): Promise<Note[]> {
  const notes = await getAllFromIndex<Note>(STORES.notes, 'userId', userId)
  return notes.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
}

export async function getNote(id: string): Promise<Note | undefined> {
  return withStore<Note | undefined>(STORES.notes, 'readonly', (store) => store.get(id))
}

export async function createNote(userId: string, input: NoteInput): Promise<Note> {
  const title = input.title.trim()
  const body = input.body.trim()
  if (!title) throw new Error('Title is required.')

  const now = new Date().toISOString()
  const note: Note = {
    id: createId(),
    userId,
    title,
    body,
    createdAt: now,
    updatedAt: now,
  }

  await withStore(STORES.notes, 'readwrite', (store) => store.add(note))
  return note
}

export async function updateNote(
  userId: string,
  id: string,
  input: NoteInput,
): Promise<Note> {
  const existing = await getNote(id)
  if (!existing || existing.userId !== userId) {
    throw new Error('Note not found.')
  }

  const title = input.title.trim()
  const body = input.body.trim()
  if (!title) throw new Error('Title is required.')

  const updated: Note = {
    ...existing,
    title,
    body,
    updatedAt: new Date().toISOString(),
  }

  await withStore(STORES.notes, 'readwrite', (store) => store.put(updated))
  return updated
}

export async function deleteNote(userId: string, id: string): Promise<void> {
  const existing = await getNote(id)
  if (!existing || existing.userId !== userId) {
    throw new Error('Note not found.')
  }
  await withStore(STORES.notes, 'readwrite', (store) => store.delete(id))
}
