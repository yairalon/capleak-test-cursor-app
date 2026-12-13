import { createSalt, hashPassword, verifyPassword } from './crypto'
import { STORES, getAllFromIndex, withStore } from './database'
import type { User } from './types'

function createId(): string {
  return crypto.randomUUID()
}

export async function findUserByEmail(email: string): Promise<User | undefined> {
  const normalized = email.trim().toLowerCase()
  const matches = await getAllFromIndex<User>(STORES.users, 'email', normalized)
  return matches[0]
}

export async function signUp(email: string, password: string): Promise<User> {
  const normalized = email.trim().toLowerCase()
  if (!normalized || !normalized.includes('@')) {
    throw new Error('Enter a valid email address.')
  }
  if (password.length < 6) {
    throw new Error('Password must be at least 6 characters.')
  }

  const existing = await findUserByEmail(normalized)
  if (existing) {
    throw new Error('An account with that email already exists.')
  }

  const salt = createSalt()
  const passwordHash = await hashPassword(password, salt)
  const user: User = {
    id: createId(),
    email: normalized,
    passwordHash,
    salt,
    createdAt: new Date().toISOString(),
  }

  await withStore(STORES.users, 'readwrite', (store) => store.add(user))
  return user
}

export async function signIn(email: string, password: string): Promise<User> {
  const user = await findUserByEmail(email)
  if (!user) {
    throw new Error('Invalid email or password.')
  }

  const ok = await verifyPassword(password, user.salt, user.passwordHash)
  if (!ok) {
    throw new Error('Invalid email or password.')
  }

  return user
}

export async function getUserById(id: string): Promise<User | undefined> {
  return withStore<User | undefined>(STORES.users, 'readonly', (store) => store.get(id))
}
