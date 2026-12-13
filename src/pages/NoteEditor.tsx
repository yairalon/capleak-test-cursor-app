import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { useAuth } from '../context/AuthContext'
import { createNote, deleteNote, getNote, updateNote } from '../db/notes'

export function NoteEditor() {
  const { noteId } = useParams()
  const isNew = !noteId || noteId === 'new'
  const { user } = useAuth()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [createdAt, setCreatedAt] = useState<string | null>(null)
  const [loading, setLoading] = useState(!isNew)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isNew || !user || !noteId) return
    let cancelled = false

    async function load() {
      try {
        const note = await getNote(noteId!)
        if (!note || note.userId !== user!.id) {
          throw new Error('Note not found.')
        }
        if (!cancelled) {
          setTitle(note.title)
          setBody(note.body)
          setCreatedAt(note.createdAt)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load note.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [isNew, noteId, user])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (!user) return
    setSaving(true)
    setError('')
    try {
      if (isNew) {
        const created = await createNote(user.id, { title, body })
        navigate(`/notes/${created.id}`, { replace: true })
      } else if (noteId) {
        await updateNote(user.id, noteId, { title, body })
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save note.')
    } finally {
      setSaving(false)
    }
  }

  async function onDelete() {
    if (!user || !noteId || isNew) return
    if (!window.confirm('Delete this note? This cannot be undone.')) return
    setSaving(true)
    try {
      await deleteNote(user.id, noteId)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete note.')
      setSaving(false)
    }
  }

  return (
    <Layout>
      <section className="editor">
        <div className="editor-head">
          <div>
            <p className="eyebrow">
              <Link to="/dashboard">← Back to notes</Link>
            </p>
            <h1>{isNew ? 'New note' : 'Edit note'}</h1>
            {createdAt ? (
              <p className="muted">
                Created{' '}
                {new Intl.DateTimeFormat(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(new Date(createdAt))}
              </p>
            ) : null}
          </div>
        </div>

        {loading ? (
          <p className="muted" role="status">
            Loading…
          </p>
        ) : (
          <form className="form editor-form" onSubmit={onSubmit}>
            <label>
              Title
              <input
                type="text"
                required
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Note title"
              />
            </label>
            <label>
              Body
              <textarea
                rows={12}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your note…"
              />
            </label>
            {error ? <p className="form-error">{error}</p> : null}
            <div className="editor-actions">
              <button className="btn" type="submit" disabled={saving}>
                {saving ? 'Saving…' : isNew ? 'Create note' : 'Save changes'}
              </button>
              {!isNew ? (
                <button
                  type="button"
                  className="btn btn-danger"
                  disabled={saving}
                  onClick={() => void onDelete()}
                >
                  Delete
                </button>
              ) : null}
            </div>
          </form>
        )}
      </section>
    </Layout>
  )
}
