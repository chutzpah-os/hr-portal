'use client'

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type FormEvent } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { FAQ, PostCategory } from '@/lib/blog'
import MarkdownRenderer from '@/components/ui/MarkdownRenderer'

const ALL_LOCALES = ['en', 'pt', 'es', 'fr', 'ca'] as const
type Locale = (typeof ALL_LOCALES)[number]

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

interface LocaleFields {
  title: string
  date: string
  excerpt: string
  category: PostCategory
  tags: string
  groups: string
  faqs: FAQ[]
  content: string
}

function emptyFields(): LocaleFields {
  return {
    title: '',
    date: new Date().toISOString().slice(0, 10),
    excerpt: '',
    category: 'non-technical',
    tags: '',
    groups: '',
    faqs: [],
    content: '',
  }
}

async function uploadImage(file: File, slugHint: string): Promise<string> {
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
  const base64 = dataUrl.split(',')[1] ?? ''
  const res = await fetch('/api/shalom-chutzpah/images', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mime: file.type, dataBase64: base64, slugHint }),
  })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error ?? 'Upload failed.')
  return data.path as string
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

// Warn before closing/reloading the tab, and before following an in-app link,
// while there are unsaved changes. Click interception works regardless of
// which component rendered the anchor (e.g. the "Posts" link in AdminNav).
function useUnsavedChangesGuard(dirty: boolean) {
  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (!dirty) return
      e.preventDefault()
      e.returnValue = ''
    }
    function handleClick(e: MouseEvent) {
      if (!dirty) return
      const anchor = (e.target as HTMLElement)?.closest('a')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href || !href.startsWith('/') || anchor.target === '_blank') return
      if (href === window.location.pathname) return
      const ok = window.confirm('You have unsaved changes. Leave without saving?')
      if (!ok) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('click', handleClick, true)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('click', handleClick, true)
    }
  }, [dirty])
}

interface GroupsFieldProps {
  value: string
  existingGroups: string[]
  onChange: (value: string) => void
}

function GroupsField({ value, existingGroups, onChange }: GroupsFieldProps) {
  const [draft, setDraft] = useState('')
  const groups = value.split(',').map((g) => g.trim()).filter(Boolean)
  const datalistId = 'existing-groups'

  function addGroup(raw: string) {
    const trimmed = raw.trim()
    if (!trimmed || groups.includes(trimmed)) return
    onChange([...groups, trimmed].join(', '))
    setDraft('')
  }

  function removeGroup(g: string) {
    onChange(groups.filter((x) => x !== g).join(', '))
  }

  return (
    <div>
      <label style={labelStyle}>Groups</label>
      {groups.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
          {groups.map((g) => (
            <span
              key={g}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.2rem 0.5rem',
                fontSize: '0.8rem',
                border: '1px solid var(--accent-mid)',
                borderRadius: 4,
                background: 'var(--accent-dim)',
              }}
            >
              {g}
              <button
                type="button"
                onClick={() => removeGroup(g)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', opacity: 0.7, lineHeight: 1 }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <input
          list={datalistId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addGroup(draft)
            }
          }}
          placeholder='Select existing or type a new one, e.g. "Cybersecurity/DLP"'
          style={{ ...inputStyle, flex: 1 }}
        />
        <button
          type="button"
          onClick={() => addGroup(draft)}
          style={{
            padding: '0 0.9rem',
            background: 'var(--accent)',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            cursor: 'pointer',
            whiteSpace: 'nowrap',
            fontSize: '0.85rem',
          }}
        >
          + Add
        </button>
      </div>
      <datalist id={datalistId}>
        {existingGroups.filter((g) => !groups.includes(g)).map((g) => (
          <option key={g} value={g} />
        ))}
      </datalist>
    </div>
  )
}

interface PostFormProps {
  mode: 'new' | 'edit'
  initialSlug?: string
  initialLocales?: Partial<Record<Locale, LocaleFields>>
  initialCover?: string
  existingSlugs?: string[]
  existingGroups?: string[]
}

export default function PostForm({ mode, initialSlug, initialLocales, initialCover, existingSlugs, existingGroups }: PostFormProps) {
  const router = useRouter()
  const [slug, setSlug] = useState(initialSlug ?? '')
  const [slugTouched, setSlugTouched] = useState(mode === 'edit')
  const [activeLocales, setActiveLocales] = useState<Locale[]>(() => {
    const keys = Object.keys(initialLocales ?? {}) as Locale[]
    return keys.length > 0 ? keys : ['en']
  })
  const [activeTab, setActiveTab] = useState<Locale>('en')
  const [fields, setFields] = useState<Record<Locale, LocaleFields>>(() => {
    const base = {} as Record<Locale, LocaleFields>
    for (const l of ALL_LOCALES) base[l] = initialLocales?.[l] ?? emptyFields()
    return base
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [previewContent, setPreviewContent] = useState(false)
  const [coverUrl, setCoverUrl] = useState(initialCover ?? '')
  const [uploadingCover, setUploadingCover] = useState(false)
  const [uploadingInline, setUploadingInline] = useState(false)
  const coverInputRef = useRef<HTMLInputElement>(null)
  const inlineInputRef = useRef<HTMLInputElement>(null)
  const contentRef = useRef<HTMLTextAreaElement>(null)

  useUnsavedChangesGuard(dirty)

  const availableToAdd = useMemo(() => ALL_LOCALES.filter((l) => !activeLocales.includes(l)), [activeLocales])

  const takenSlugs = useMemo(
    () => new Set((existingSlugs ?? []).filter((s) => s !== initialSlug)),
    [existingSlugs, initialSlug],
  )
  const slugError =
    slug.length === 0
      ? null
      : !SLUG_PATTERN.test(slug)
      ? 'Lowercase letters, numbers and hyphens only.'
      : takenSlugs.has(slug)
      ? 'A post with this slug already exists.'
      : null

  function updateField<K extends keyof LocaleFields>(locale: Locale, key: K, value: LocaleFields[K]) {
    setDirty(true)
    setFields((prev) => ({ ...prev, [locale]: { ...prev[locale], [key]: value } }))
  }

  function handleTitleChange(value: string) {
    updateField('en', 'title', value)
    if (!slugTouched) setSlug(slugify(value))
  }

  function addLocale(locale: Locale) {
    setDirty(true)
    setActiveLocales((prev) => [...prev, locale])
    setActiveTab(locale)
  }

  function removeLocale(locale: Locale) {
    if (locale === 'en') return
    setDirty(true)
    setActiveLocales((prev) => prev.filter((l) => l !== locale))
    if (activeTab === locale) setActiveTab('en')
  }

  function addFaq(locale: Locale) {
    setDirty(true)
    setFields((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], faqs: [...prev[locale].faqs, { question: '', answer: '' }] },
    }))
  }

  function updateFaq(locale: Locale, index: number, key: keyof FAQ, value: string) {
    setDirty(true)
    setFields((prev) => {
      const faqs = [...prev[locale].faqs]
      faqs[index] = { ...faqs[index], [key]: value }
      return { ...prev, [locale]: { ...prev[locale], faqs } }
    })
  }

  function removeFaq(locale: Locale, index: number) {
    setDirty(true)
    setFields((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], faqs: prev[locale].faqs.filter((_, i) => i !== index) },
    }))
  }

  async function handleCoverFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingCover(true)
    setError(null)
    try {
      const path = await uploadImage(file, slug || 'post')
      setCoverUrl(path)
      setDirty(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.')
    } finally {
      setUploadingCover(false)
    }
  }

  async function handleInlineFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploadingInline(true)
    setError(null)
    try {
      const path = await uploadImage(file, slug || 'post')
      const markdown = `![](${path})`
      const textarea = contentRef.current
      const base = current.content
      if (textarea) {
        const start = textarea.selectionStart ?? base.length
        const end = textarea.selectionEnd ?? base.length
        const next = base.slice(0, start) + markdown + base.slice(end)
        updateField(activeTab, 'content', next)
        const cursor = start + markdown.length
        requestAnimationFrame(() => {
          textarea.focus()
          textarea.setSelectionRange(cursor, cursor)
        })
      } else {
        updateField(activeTab, 'content', `${base}\n\n${markdown}\n`)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.')
    } finally {
      setUploadingInline(false)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)

    if (slugError) {
      setError(slugError)
      return
    }

    setSaving(true)

    const payloadLocales: Record<string, unknown> = {}
    for (const locale of activeLocales) {
      const f = fields[locale]
      payloadLocales[locale] = {
        title: f.title,
        date: f.date,
        excerpt: f.excerpt,
        category: f.category,
        tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean),
        groups: f.groups.split(',').map((g) => g.trim()).filter(Boolean),
        faqs: f.faqs.filter((faq) => faq.question.trim() && faq.answer.trim()),
        content: f.content,
        cover: coverUrl || undefined,
      }
    }

    try {
      const res = await fetch(mode === 'new' ? '/api/shalom-chutzpah/posts' : `/api/shalom-chutzpah/posts/${initialSlug}`, {
        method: mode === 'new' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, locales: payloadLocales }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.')
        return
      }
      setDirty(false)
      setNotice(
        data.warning ??
          'Saved — this will go live once the next deploy finishes (usually a minute or two).',
      )
      if (mode === 'new') {
        router.push(`/shalom-chutzpah/posts/${data.slug}/edit`)
      } else if (data.slug !== initialSlug) {
        router.push(`/shalom-chutzpah/posts/${data.slug}/edit`)
      }
    } catch {
      setError('Network error. Try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!initialSlug) return
    const ok = window.confirm(`Delete "${initialSlug}"? This removes it from every locale and can't be undone.`)
    if (!ok) return

    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/shalom-chutzpah/posts/${initialSlug}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not delete this post.')
        return
      }
      setDirty(false)
      router.push('/shalom-chutzpah/posts')
    } catch {
      setError('Network error. Try again.')
    } finally {
      setDeleting(false)
    }
  }

  const current = fields[activeTab]

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link
          href="/shalom-chutzpah/posts"
          style={{ fontSize: '0.85rem', color: 'var(--white-60)', textDecoration: 'none' }}
        >
          ← Back to posts
        </Link>
        {dirty && (
          <span style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>● Unsaved changes</span>
        )}
      </div>

      <div>
        <label style={labelStyle}>Slug</label>
        <input
          value={slug}
          onChange={(e) => {
            setDirty(true)
            setSlug(e.target.value)
            setSlugTouched(true)
          }}
          style={{ ...inputStyle, ...(slugError ? { borderColor: '#c0392b' } : {}) }}
        />
        {slugError && <p style={{ color: '#c0392b', fontSize: '0.8rem', marginTop: '0.3rem' }}>{slugError}</p>}
        {mode === 'edit' && slug !== initialSlug && !slugError && (
          <p style={{ color: 'var(--accent)', fontSize: '0.8rem', marginTop: '0.3rem' }}>
            Saving will rename this post to &quot;{slug}&quot;.
          </p>
        )}
      </div>

      <div>
        <label style={labelStyle}>Cover image</label>
        <input
          ref={coverInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif"
          onChange={handleCoverFile}
          style={{ display: 'none' }}
        />
        {coverUrl ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={coverUrl}
              alt=""
              style={{ width: 88, height: 88, objectFit: 'cover', borderRadius: 4, border: '1px solid var(--white-15)' }}
            />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--white-60)', wordBreak: 'break-all' }}>{coverUrl}</span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" onClick={() => coverInputRef.current?.click()} disabled={uploadingCover} style={smallButtonStyle}>
                  {uploadingCover ? 'Uploading…' : 'Replace'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCoverUrl('')
                    setDirty(true)
                  }}
                  style={{ ...smallButtonStyle, color: '#c0392b', borderColor: '#c0392b' }}
                >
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
      </div>

      <div style={{ display: 'flex', gap: '0.6rem', borderBottom: '1px solid var(--white-15)', paddingBottom: '0.5rem', flexWrap: 'wrap' }}>
        {activeLocales.map((locale) => {
          const isActive = activeTab === locale
          return (
            <div
              key={locale}
              style={{
                display: 'flex',
                alignItems: 'stretch',
                borderRadius: 4,
                overflow: 'hidden',
                border: `1px solid ${isActive ? 'var(--accent)' : 'var(--white-30)'}`,
              }}
            >
              <button
                type="button"
                onClick={() => setActiveTab(locale)}
                style={{
                  textTransform: 'uppercase',
                  padding: '0.3rem 0.7rem',
                  background: isActive ? 'var(--accent)' : 'transparent',
                  color: isActive ? '#fff' : 'inherit',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                {locale}
              </button>
              {locale !== 'en' && (
                <button
                  type="button"
                  onClick={() => removeLocale(locale)}
                  title={`Remove ${locale}`}
                  style={{
                    padding: '0.3rem 0.5rem',
                    background: isActive ? 'var(--accent)' : 'transparent',
                    color: isActive ? '#fff' : 'inherit',
                    borderLeft: `1px solid ${isActive ? 'rgba(255,255,255,0.4)' : 'var(--white-20)'}`,
                    opacity: 0.75,
                    cursor: 'pointer',
                  }}
                >
                  ×
                </button>
              )}
            </div>
          )
        })}
        {availableToAdd.map((locale) => (
          <button
            key={locale}
            type="button"
            onClick={() => addLocale(locale)}
            style={{
              textTransform: 'uppercase',
              padding: '0.3rem 0.7rem',
              borderRadius: 4,
              background: 'none',
              border: '1px dashed var(--white-30)',
              color: 'inherit',
              opacity: 0.6,
              cursor: 'pointer',
            }}
          >
            + {locale}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div>
          <label style={labelStyle}>Title</label>
          <input
            value={current.title}
            onChange={(e) =>
              activeTab === 'en' ? handleTitleChange(e.target.value) : updateField(activeTab, 'title', e.target.value)
            }
            style={inputStyle}
          />
        </div>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 160px' }}>
            <label style={labelStyle}>Date</label>
            <input type="date" value={current.date} onChange={(e) => updateField(activeTab, 'date', e.target.value)} style={inputStyle} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={labelStyle}>Category</label>
            <select
              value={current.category}
              onChange={(e) => updateField(activeTab, 'category', e.target.value as PostCategory)}
              style={inputStyle}
            >
              <option value="technical">technical</option>
              <option value="non-technical">non-technical</option>
            </select>
          </div>
        </div>

        <div>
          <label style={labelStyle}>Excerpt ({current.excerpt.length} chars)</label>
          <textarea value={current.excerpt} onChange={(e) => updateField(activeTab, 'excerpt', e.target.value)} rows={2} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Tags (comma-separated)</label>
          <input value={current.tags} onChange={(e) => updateField(activeTab, 'tags', e.target.value)} style={inputStyle} />
        </div>

        <GroupsField
          value={current.groups}
          existingGroups={existingGroups ?? []}
          onChange={(v) => updateField(activeTab, 'groups', v)}
        />

        <div>
          <label style={labelStyle}>FAQs</label>
          {current.faqs.map((faq, i) => (
            <div
              key={i}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.3rem',
                marginBottom: '0.5rem',
                padding: '0.5rem',
                border: '1px solid var(--white-10)',
                borderRadius: 4,
              }}
            >
              <input
                placeholder="Question"
                value={faq.question}
                onChange={(e) => updateFaq(activeTab, i, 'question', e.target.value)}
                style={inputStyle}
              />
              <textarea
                placeholder="Answer"
                value={faq.answer}
                onChange={(e) => updateFaq(activeTab, i, 'answer', e.target.value)}
                rows={2}
                style={inputStyle}
              />
              <button
                type="button"
                onClick={() => removeFaq(activeTab, i)}
                style={{ alignSelf: 'flex-end', background: 'none', border: 'none', color: 'inherit', opacity: 0.6, fontSize: '0.8rem', cursor: 'pointer' }}
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => addFaq(activeTab)}
            style={{ background: 'none', border: '1px dashed var(--white-30)', borderRadius: 4, color: 'inherit', padding: '0.3rem 0.7rem', fontSize: '0.8rem', cursor: 'pointer' }}
          >
            + Add FAQ
          </button>
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <label style={labelStyle}>Content (markdown)</label>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.3rem' }}>
              <input
                ref={inlineInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleInlineFile}
                style={{ display: 'none' }}
              />
              <button
                type="button"
                onClick={() => inlineInputRef.current?.click()}
                disabled={uploadingInline || previewContent}
                style={smallButtonStyle}
              >
                {uploadingInline ? 'Uploading…' : '+ Insert image'}
              </button>
              <button
                type="button"
                onClick={() => setPreviewContent((p) => !p)}
                style={smallButtonStyle}
              >
                {previewContent ? 'Edit' : 'Preview'}
              </button>
            </div>
          </div>
          {previewContent ? (
            <div
              style={{
                border: '1px solid var(--accent-mid)',
                borderRadius: 4,
                padding: '1rem',
                minHeight: '20rem',
                background: 'var(--accent-dim)',
              }}
            >
              {current.content.trim() ? (
                <MarkdownRenderer content={current.content} className="prose-blog" />
              ) : (
                <p style={{ opacity: 0.5, fontSize: '0.9rem' }}>Nothing to preview yet.</p>
              )}
            </div>
          ) : (
            <textarea
              ref={contentRef}
              value={current.content}
              onChange={(e) => updateField(activeTab, 'content', e.target.value)}
              rows={16}
              style={{ ...inputStyle, fontFamily: 'monospace' }}
            />
          )}
        </div>
      </div>

      {error && <p style={{ color: '#c0392b' }}>{error}</p>}
      {notice && <p style={{ color: '#2e7d32' }}>{notice}</p>}

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
        <button
          type="submit"
          disabled={saving || !!slugError}
          style={{
            padding: '0.7rem 1.5rem',
            background: 'var(--accent)',
            color: '#fff',
            border: 'none',
            borderRadius: 4,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            fontSize: '0.85rem',
            cursor: saving || slugError ? 'default' : 'pointer',
            opacity: saving || slugError ? 0.6 : 1,
          }}
        >
          {saving ? 'Saving…' : mode === 'new' ? 'Create post' : 'Save changes'}
        </button>

        {mode === 'edit' && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            style={{
              padding: '0.7rem 1.2rem',
              background: 'none',
              color: '#c0392b',
              border: '1px solid #c0392b',
              borderRadius: 4,
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              fontSize: '0.85rem',
              cursor: deleting ? 'default' : 'pointer',
              opacity: deleting ? 0.6 : 1,
            }}
          >
            {deleting ? 'Deleting…' : 'Delete post'}
          </button>
        )}
      </div>
    </form>
  )
}

const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  opacity: 0.7,
  marginBottom: '0.3rem',
}

const inputStyle: CSSProperties = {
  width: '100%',
  padding: '0.6rem',
  background: 'var(--accent-dim)',
  border: '1px solid var(--accent-mid)',
  borderRadius: 4,
  color: 'inherit',
}

const smallButtonStyle: CSSProperties = {
  fontSize: '0.75rem',
  background: 'none',
  border: '1px solid var(--white-30)',
  borderRadius: 4,
  padding: '0.3rem 0.7rem',
  cursor: 'pointer',
  color: 'inherit',
  whiteSpace: 'nowrap',
}
