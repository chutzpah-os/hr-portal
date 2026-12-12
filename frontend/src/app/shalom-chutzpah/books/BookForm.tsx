'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { Book, BookLanguageCode } from '@/data/writing'
import {
  Field,
  FormActions,
  FormHeader,
  ImageField,
  TagsField,
  inputStyle,
  useUnsavedChangesGuard,
} from '../adminFormShared'

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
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
  existingTopics?: string[]
}

export default function BookForm({ mode, initialBook, existingIds, existingTopics }: BookFormProps) {
  const router = useRouter()
  const [book, setBook] = useState<Book>(() => initialBook ?? emptyBook())
  const [idTouched, setIdTouched] = useState(mode === 'edit')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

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

      <TagsField
        label="Topics"
        values={book.topics}
        onChange={(topics) => {
          setDirty(true)
          setBook((prev) => ({ ...prev, topics }))
        }}
        suggestions={existingTopics}
        placeholder='Select existing or type a new one, e.g. "Mindset"'
      />

      <ImageField label="Cover image" value={book.cover} onChange={(path) => update('cover', path)} slugHint={book.id || 'book'} aspectRatio="3 / 4" maxPreviewWidth={160} />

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
