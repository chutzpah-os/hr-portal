'use client'

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { Book, BookLanguageCode, BookTopic } from '@/data/writing'
import {
  Field,
  FormActions,
  FormHeader,
  inputStyle,
  smallButtonStyle,
  uploadImage,
  useUnsavedChangesGuard,
} from '../adminFormShared'

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const TOPICS: { value: BookTopic; label: string }[] = [
  { value: 'power', label: 'Power' },
  { value: 'communication', label: 'Communication' },
  { value: 'languages', label: 'Languages' },
]
const LANGUAGE_CODES: BookLanguageCode[] = ['pt', 'en']

function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function emptyBook(): Book {
  return {
    id: '',
    title: '',
    description: '',
    language: '',
    languageCode: 'en',
    topics: [],
    cover: '',
    status: 'published',
  }
}

interface BookFormProps {
  mode: 'new' | 'edit'
  initialBook?: Book
  existingIds?: string[]
}

export default function BookForm({ mode, initialBook, existingIds }: BookFormProps) {
  const router = useRouter()
  const [book, setBook] = useState<Book>(() => initialBook ?? emptyBook())
  const [idTouched, setIdTouched] = useState(mode === 'edit')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [uploadingCover, setUploadingCover] = useState(false)
  const coverInputRef = useRef<HTMLInputElement>(null)

  useUnsavedChangesGuard(dirty)

  const takenIds = useMemo(() => new Set((existingIds ?? []).filter((id) => id !== initialBook?.id)), [existingIds, initialBook])
  const idError =
    book.id.length === 0
      ? null
      : !SLUG_PATTERN.test(book.id)
      ? 'Lowercase letters, numbers and hyphens only.'
      : takenIds.has(book.id)
      ? 'A book with this id already exists.'
      : null

  function update<K extends keyof Book>(key: K, value: Book[K]) {
    setDirty(true)
    setBook((prev) => ({ ...prev, [key]: value }))
  }

  function handleTitleChange(value: string) {
    update('title', value)
    if (!idTouched) update('id', slugify(value))
  }

  function toggleTopic(topic: BookTopic) {
    setDirty(true)
    setBook((prev) => ({
      ...prev,
      topics: prev.topics.includes(topic) ? prev.topics.filter((t) => t !== topic) : [...prev.topics, topic],
    }))
  }

  async function handleCoverFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingCover(true)
    setError(null)
    try {
      const path = await uploadImage(file, book.id || 'book')
      update('cover', path)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.')
    } finally {
      setUploadingCover(false)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (idError) {
      setError(idError)
      return
    }
    if (book.topics.length === 0) {
      setError('Pick at least one topic.')
      return
    }

    setSaving(true)
    try {
      const res = await fetch(mode === 'new' ? '/api/shalom-chutzpah/books' : `/api/shalom-chutzpah/books/${initialBook?.id}`, {
        method: mode === 'new' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(book),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.')
        return
      }
      setDirty(false)
      setNotice('Saved — this will go live once the next deploy finishes (usually a minute or two).')
      if (mode === 'new' || data.id !== initialBook?.id) {
        router.push(`/shalom-chutzpah/books/${data.id}/edit`)
      }
    } catch {
      setError('Network error. Try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!initialBook) return
    const ok = window.confirm(`Delete "${initialBook.title}"? This can't be undone.`)
    if (!ok) return
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/shalom-chutzpah/books/${initialBook.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not delete this book.')
        return
      }
      setDirty(false)
      router.push('/shalom-chutzpah/books')
    } catch {
      setError('Network error. Try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FormHeader backHref="/shalom-chutzpah/books" backLabel="← Back to writing" dirty={dirty} />

      <Field label="Id">
        <input
          value={book.id}
          onChange={(e) => {
            setIdTouched(true)
            update('id', e.target.value)
          }}
          style={{ ...inputStyle, ...(idError ? { borderColor: '#c0392b' } : {}) }}
        />
        {idError && <p style={{ color: '#c0392b', fontSize: '0.8rem', marginTop: '0.3rem' }}>{idError}</p>}
      </Field>

      <Field label="Title">
        <input value={book.title} onChange={(e) => handleTitleChange(e.target.value)} style={inputStyle} />
      </Field>

      <Field label="Subtitle (optional)">
        <input value={book.subtitle ?? ''} onChange={(e) => update('subtitle', e.target.value)} style={inputStyle} />
      </Field>

      <Field label="Description">
        <textarea value={book.description} onChange={(e) => update('description', e.target.value)} rows={3} style={inputStyle} />
      </Field>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 200px' }}>
          <Field label="Language (display name)">
            <input value={book.language} onChange={(e) => update('language', e.target.value)} style={inputStyle} />
          </Field>
        </div>
        <div style={{ flex: '1 1 140px' }}>
          <Field label="Language code">
            <select value={book.languageCode} onChange={(e) => update('languageCode', e.target.value as BookLanguageCode)} style={inputStyle}>
              {LANGUAGE_CODES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div style={{ flex: '1 1 160px' }}>
          <Field label="Status">
            <select value={book.status} onChange={(e) => update('status', e.target.value as Book['status'])} style={inputStyle}>
              <option value="published">published</option>
              <option value="coming-soon">coming-soon</option>
            </select>
          </Field>
        </div>
      </div>

      <Field label="Topics">
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {TOPICS.map((t) => {
            const active = book.topics.includes(t.value)
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => toggleTopic(t.value)}
                style={{
                  padding: '0.3rem 0.8rem',
                  borderRadius: 4,
                  border: `1px solid ${active ? 'var(--accent)' : 'var(--white-30)'}`,
                  background: active ? 'var(--accent)' : 'transparent',
                  color: active ? '#fff' : 'inherit',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                }}
              >
                {t.label}
              </button>
            )
          })}
        </div>
      </Field>

      <Field label="Cover image">
        <input ref={coverInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleCoverFile} style={{ display: 'none' }} />
        {book.cover ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={book.cover} alt="" style={{ width: 70, height: 100, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--white-15)' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--white-60)', wordBreak: 'break-all' }}>{book.cover}</span>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" onClick={() => coverInputRef.current?.click()} disabled={uploadingCover} style={smallButtonStyle}>
                  {uploadingCover ? 'Uploading…' : 'Replace'}
                </button>
                <button type="button" onClick={() => update('cover', '')} style={{ ...smallButtonStyle, color: '#c0392b', borderColor: '#c0392b' }}>
                  Remove
                </button>
              </div>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => coverInputRef.current?.click()} disabled={uploadingCover} style={smallButtonStyle}>
            {uploadingCover ? 'Uploading…' : '+ Upload cover image'}
          </button>
        )}
      </Field>

      <Field label="Amazon ASIN (optional)">
        <input value={book.asin ?? ''} onChange={(e) => update('asin', e.target.value)} style={inputStyle} />
      </Field>

      {error && <p style={{ color: '#c0392b' }}>{error}</p>}
      {notice && <p style={{ color: '#2e7d32' }}>{notice}</p>}

      <FormActions
        saving={saving}
        savingLabel="Saving…"
        submitLabel={mode === 'new' ? 'Create book' : 'Save changes'}
        submitDisabled={!!idError}
        onDelete={mode === 'edit' ? handleDelete : undefined}
        deleting={deleting}
        deleteLabel="Delete book"
      />
    </form>
  )
}
