import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Footer } from './Footer'

type LayoutProps = {
  children: ReactNode
  variant?: 'marketing' | 'app'
}

export function Layout({ children, variant = 'app' }: LayoutProps) {
  const { user, logout } = useAuth()

  return (
    <div className={`shell shell-${variant}`}>
      <header className="topbar">
        <Link to="/" className="brand">
          TeamNotes
        </Link>
        <nav className="nav" aria-label="Primary">
          {user ? (
            <>
              <NavLink to="/dashboard" className={({ isActive }) => (isActive ? 'active' : undefined)}>
                Dashboard
              </NavLink>
              <NavLink to="/notes/new" className={({ isActive }) => (isActive ? 'active' : undefined)}>
                New note
              </NavLink>
              <button type="button" className="linkish" onClick={logout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={({ isActive }) => (isActive ? 'active' : undefined)}>
                Log in
              </NavLink>
              <NavLink to="/signup" className="btn btn-small">
                Sign up
              </NavLink>
            </>
          )}
        </nav>
      </header>
      <main className="main">{children}</main>
      <Footer />
    </div>
  )
}
