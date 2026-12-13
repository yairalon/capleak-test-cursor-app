import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { getUserById, signIn, signUp } from '../db/auth'
import type { User } from '../db/types'

const SESSION_KEY = 'teamnotes-session-user-id'

type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function restore() {
      try {
        const id = localStorage.getItem(SESSION_KEY)
        if (!id) return
        const found = await getUserById(id)
        if (!cancelled && found) setUser(found)
        if (!found) localStorage.removeItem(SESSION_KEY)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void restore()
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const next = await signIn(email, password)
    localStorage.setItem(SESSION_KEY, next.id)
    setUser(next)
  }, [])

  const register = useCallback(async (email: string, password: string) => {
    const next = await signUp(email, password)
    localStorage.setItem(SESSION_KEY, next.id)
    setUser(next)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout }),
    [user, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
