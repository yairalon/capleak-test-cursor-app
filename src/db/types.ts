export interface User {
  id: string
  email: string
  passwordHash: string
  salt: string
  createdAt: string
}

export interface Note {
  id: string
  userId: string
  title: string
  body: string
  createdAt: string
  updatedAt: string
}

export type NoteInput = {
  title: string
  body: string
}
