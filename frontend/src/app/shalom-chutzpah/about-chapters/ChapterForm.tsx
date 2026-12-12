'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { AboutChapter } from '@/data/about'
import { Field, FormActions, FormHeader, ImageField, inputStyle, useUnsavedChangesGuard } from '../adminFormShared'

const LOCALES = ['en', 'pt', 'es', 'fr', 'ca'] as const
type Locale = (typeof LOCALES)[number]

const SUFFIX: Record<Locale, string> = { en: '', pt: 'Pt', es: 'Es', fr: 'Fr', ca: 'Ca' }

function labelKey(locale: Locale) {
  return `label${SUFFIX[locale]}` as keyof AboutChapter
}
function paragraphsKey(locale: Locale) {
  return `paragraphs${SUFFIX[locale]}` as keyof AboutChapter
}
function closingKey(locale: Locale) {
  return `closing${SUFFIX[locale]}` as keyof AboutChapter
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

function slugify(label: string): string {
  return label
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function emptyChapter(): AboutChapter {
  return {
    id: '',
    label: '',
    labelPt: '',
    labelEs: '',
    labelFr: '',
    labelCa: '',
    paragraphs: [],
    paragraphsPt: [],
    paragraphsEs: [],
    paragraphsFr: [],
    paragraphsCa: [],
  }
}

interface ChapterFormProps {
  mode: 'new' | 'edit'
  initialChapter?: AboutChapter
  existingIds?: string[]
}

export default function ChapterForm({ mode, initialChapter, existingIds }: ChapterFormProps) {
  const router = useRouter()
  const [chapter, setChapter] = useState<AboutChapter>(() => initialChapter ?? emptyChapter())
  const [idTouched, setIdTouched] = useState(mode === 'edit')
  const [activeTab, setActiveTab] = useState<Locale>('en')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useUnsavedChangesGuard(dirty)

  const takenIds = useMemo(() => new Set((existingIds ?? []).filter((id) => id !== initialChapter?.id)), [existingIds, initialChapter])
  const idError =
    chapter.id.length === 0
      ? null
      : !SLUG_PATTERN.test(chapter.id)
      ? 'Lowercase letters, numbers and hyphens only.'
      : takenIds.has(chapter.id)
      ? 'A chapter with this id already exists.'
      : null

  function update<K extends keyof AboutChapter>(key: K, value: AboutChapter[K]) {
    setDirty(true)
    setChapter((prev) => ({ ...prev, [key]: value }))
  }

  function handleLabelChange(locale: Locale, value: string) {
    update(labelKey(locale), value as never)
    if (locale === 'en' && !idTouched) update('id', slugify(value))
  }

  const currentLabel = (chapter[labelKey(activeTab)] as string) ?? ''
  const currentParagraphs = ((chapter[paragraphsKey(activeTab)] as string[]) ?? []).join('\n\n')
  const currentClosing = (chapter[closingKey(activeTab)] as string | undefined) ?? ''

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (idError) {
      setError(idError)
      return
    }

    setSaving(true)
    try {
      const res = await fetch(
        mode === 'new' ? '/api/shalom-chutzpah/about-chapters' : `/api/shalom-chutzpah/about-chapters/${initialChapter?.id}`,
        {
          method: mode === 'new' ? 'POST' : 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(chapter),
        },
      )
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.')
        return
      }
      setDirty(false)
      setNotice('Saved — this will go live once the next deploy finishes (usually a minute or two).')
      if (mode === 'new' || data.id !== initialChapter?.id) {
        router.push(`/shalom-chutzpah/about-chapters/${data.id}/edit`)
      }
    } catch {
      setError('Network error. Try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!initialChapter) return
    const ok = window.confirm(`Delete "${initialChapter.label}"? This can't be undone.`)
    if (!ok) return
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/shalom-chutzpah/about-chapters/${initialChapter.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not delete this chapter.')
        return
      }
      setDirty(false)
      router.push('/shalom-chutzpah/about-chapters')
    } catch {
      setError('Network error. Try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FormHeader backHref="/shalom-chutzpah/about-chapters" backLabel="← Back to about" dirty={dirty} />

      <Field label="Id">
        <input
          value={chapter.id}
          onChange={(e) => {
            setIdTouched(true)
            update('id', e.target.value)
          }}
          style={{ ...inputStyle, ...(idError ? { borderColor: '#c0392b' } : {}) }}
        />
        {idError && <p style={{ color: '#c0392b', fontSize: '0.8rem', marginTop: '0.3rem' }}>{idError}</p>}
      </Field>

      <p style={{ fontSize: '0.8rem', opacity: 0.6 }}>
        This chapter needs real text in all 5 languages — the About page has no fallback if one is left blank.
      </p>

      <ImageField
        label="Chapter image (optional)"
        value={chapter.image ?? ''}
        onChange={(path) => update('image', (path || undefined) as never)}
        slugHint={chapter.id || 'chapter'}
        aspectRatio="16 / 9"
        maxPreviewWidth={280}
      />

      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', borderBottom: '1px solid var(--white-15)', paddingBottom: '0.5rem' }}>
        {LOCALES.map((locale) => (
          <button
            key={locale}
            type="button"
            onClick={() => setActiveTab(locale)}
            style={{
              textTransform: 'uppercase',
              padding: '0.3rem 0.7rem',
              borderRadius: 4,
              background: activeTab === locale ? 'var(--accent)' : 'transparent',
              color: activeTab === locale ? '#fff' : 'inherit',
              border: `1px solid ${activeTab === locale ? 'var(--accent)' : 'var(--white-30)'}`,
              cursor: 'pointer',
            }}
          >
            {locale}
          </button>
        ))}
      </div>

      <Field label={`Label (${activeTab})`}>
        <input value={currentLabel} onChange={(e) => handleLabelChange(activeTab, e.target.value)} style={inputStyle} />
      </Field>

      <Field label={`Paragraphs (${activeTab}) — separate with a blank line`}>
        <textarea
          value={currentParagraphs}
          onChange={(e) => update(paragraphsKey(activeTab), e.target.value.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean) as never)}
          rows={10}
          style={inputStyle}
        />
      </Field>

      <Field label={`Closing quote (${activeTab}, optional)`}>
        <input value={currentClosing} onChange={(e) => update(closingKey(activeTab), e.target.value as never)} style={inputStyle} />
      </Field>

      {error && <p style={{ color: '#c0392b' }}>{error}</p>}
      {notice && <p style={{ color: '#2e7d32' }}>{notice}</p>}

      <FormActions
        saving={saving}
        savingLabel="Saving…"
        submitLabel={mode === 'new' ? 'Create chapter' : 'Save changes'}
        submitDisabled={!!idError}
        onDelete={mode === 'edit' ? handleDelete : undefined}
        deleting={deleting}
        deleteLabel="Delete chapter"
      />
    </form>
  )
}
