import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { deleteNote, listNotesForUser } from '../db/notes'
import type { Note } from '../db/types'

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

export function Dashboard() {
  const { user } = useAuth()
  const [notes, setNotes] = useState<Note[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    if (!user) return
    let cancelled = false

    async function load() {
      try {
        const rows = await listNotesForUser(user!.id)
        if (!cancelled) setNotes(rows)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load notes.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [user])

  async function onDelete(id: string) {
    if (!user) return
    if (!window.confirm('Delete this note? This cannot be undone.')) return
    setDeletingId(id)
    setError('')
    try {
      await deleteNote(user.id, id)
      setNotes((prev) => prev.filter((n) => n.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete note.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Layout>
      <section className="dashboard">
        <div className="dashboard-head">
          <div>
            <h1>Your notes</h1>
            <p className="muted">Signed in as {user?.email}</p>
          </div>
          <Link to="/notes/new" className="btn">
            New note
          </Link>
        </div>

        {error ? <p className="form-error">{error}</p> : null}

        {loading ? (
          <p className="muted" role="status">
            Loading notes…
          </p>
        ) : notes.length === 0 ? (
          <div className="empty-state">
            <h2>No notes yet</h2>
            <p className="muted">Create your first private note to get started.</p>
            <Link to="/notes/new" className="btn">
              Write a note
            </Link>
          </div>
        ) : (
          <ul className="note-list">
            {notes.map((note) => (
              <li key={note.id} className="note-row">
                <div className="note-row-main">
                  <Link to={`/notes/${note.id}`} className="note-title">
                    {note.title}
                  </Link>
                  <p className="note-preview">{note.body || 'No body yet.'}</p>
                  <time dateTime={note.createdAt}>Created {formatDate(note.createdAt)}</time>
                </div>
                <div className="note-actions">
                  <Link to={`/notes/${note.id}`} className="btn btn-ghost btn-small">
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="btn btn-danger btn-small"
                    disabled={deletingId === note.id}
                    onClick={() => void onDelete(note.id)}
                  >
                    {deletingId === note.id ? 'Deleting…' : 'Delete'}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Layout>
  )
}
