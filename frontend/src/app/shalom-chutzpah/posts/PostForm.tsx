'use client'

import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { FAQ, PostCategory } from '@/lib/blog'
import { extractYoutubeId } from '@/lib/youtube'
import { extractInstagramEmbedUrl } from '@/lib/instagram'
import type { VideoEntry } from '@/lib/videoEntry'
import MarkdownRenderer from '@/components/ui/MarkdownRenderer'
import {
  FormActions,
  FormHeader,
  LocaleTabBar,
  inputStyle,
  labelStyle,
  smallButtonStyle,
  uploadImage,
  useUnsavedChangesGuard,
} from '../adminFormShared'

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
  youtubeUrls: VideoEntry[]
  instagramUrls: VideoEntry[]
}

const MAX_YOUTUBE_VIDEOS = 6
const MAX_INSTAGRAM_VIDEOS = 6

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
    youtubeUrls: [],
    instagramUrls: [],
  }
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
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

  function addVideo(field: 'youtubeUrls' | 'instagramUrls', locale: Locale, max: number) {
    if (fields[locale][field].length >= max) return
    setDirty(true)
    setFields((prev) => ({ ...prev, [locale]: { ...prev[locale], [field]: [...prev[locale][field], { url: '', title: '' }] } }))
  }

  function updateVideo(field: 'youtubeUrls' | 'instagramUrls', locale: Locale, index: number, key: 'url' | 'title', value: string) {
    setDirty(true)
    setFields((prev) => {
      const list = [...prev[locale][field]]
      list[index] = { ...list[index], [key]: value }
      return { ...prev, [locale]: { ...prev[locale], [field]: list } }
    })
  }

  function removeVideo(field: 'youtubeUrls' | 'instagramUrls', locale: Locale, index: number) {
    setDirty(true)
    setFields((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], [field]: prev[locale][field].filter((_, i) => i !== index) },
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
        youtubeUrls: f.youtubeUrls
          .map((v) => ({ url: v.url.trim(), title: v.title?.trim() || undefined }))
          .filter((v) => v.url),
        instagramUrls: f.instagramUrls
          .map((v) => ({ url: v.url.trim(), title: v.title?.trim() || undefined }))
          .filter((v) => v.url),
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
      <FormHeader backHref="/shalom-chutzpah/posts" backLabel="← Back to posts" dirty={dirty} />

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

      <LocaleTabBar
        allLocales={ALL_LOCALES}
        requiredLocale="en"
        activeLocales={activeLocales}
        activeTab={activeTab}
        onSelect={setActiveTab}
        onAdd={addLocale}
        onRemove={removeLocale}
      />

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

        <div>
          <label style={labelStyle}>Recommended videos (YouTube, up to {MAX_YOUTUBE_VIDEOS})</label>
          {current.youtubeUrls.map((video, i) => {
            const valid = !video.url.trim() || !!extractYoutubeId(video.url)
            return (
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
                  value={video.url}
                  onChange={(e) => updateVideo('youtubeUrls', activeTab, i, 'url', e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  style={{ ...inputStyle, borderColor: valid ? undefined : '#c0392b' }}
                />
                <input
                  value={video.title ?? ''}
                  onChange={(e) => updateVideo('youtubeUrls', activeTab, i, 'title', e.target.value)}
                  placeholder="Title (optional)"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => removeVideo('youtubeUrls', activeTab, i)}
                  style={{ alignSelf: 'flex-end', background: 'none', border: 'none', color: 'inherit', opacity: 0.6, fontSize: '0.8rem', cursor: 'pointer' }}
                >
                  Remove
                </button>
              </div>
            )
          })}
          {current.youtubeUrls.length < MAX_YOUTUBE_VIDEOS && (
            <button
              type="button"
              onClick={() => addVideo('youtubeUrls', activeTab, MAX_YOUTUBE_VIDEOS)}
              style={{ background: 'none', border: '1px dashed var(--white-30)', borderRadius: 4, color: 'inherit', padding: '0.3rem 0.7rem', fontSize: '0.8rem', cursor: 'pointer' }}
            >
              + Add video
            </button>
          )}
        </div>

        <div>
          <label style={labelStyle}>Recommended videos (Instagram, up to {MAX_INSTAGRAM_VIDEOS})</label>
          {current.instagramUrls.map((video, i) => {
            const valid = !video.url.trim() || !!extractInstagramEmbedUrl(video.url)
            return (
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
                  value={video.url}
                  onChange={(e) => updateVideo('instagramUrls', activeTab, i, 'url', e.target.value)}
                  placeholder="https://www.instagram.com/reel/..."
                  style={{ ...inputStyle, borderColor: valid ? undefined : '#c0392b' }}
                />
                <input
                  value={video.title ?? ''}
                  onChange={(e) => updateVideo('instagramUrls', activeTab, i, 'title', e.target.value)}
                  placeholder="Title (optional)"
                  style={inputStyle}
                />
                <button
                  type="button"
                  onClick={() => removeVideo('instagramUrls', activeTab, i)}
                  style={{ alignSelf: 'flex-end', background: 'none', border: 'none', color: 'inherit', opacity: 0.6, fontSize: '0.8rem', cursor: 'pointer' }}
                >
                  Remove
                </button>
              </div>
            )
          })}
          {current.instagramUrls.length < MAX_INSTAGRAM_VIDEOS && (
            <button
              type="button"
              onClick={() => addVideo('instagramUrls', activeTab, MAX_INSTAGRAM_VIDEOS)}
              style={{ background: 'none', border: '1px dashed var(--white-30)', borderRadius: 4, color: 'inherit', padding: '0.3rem 0.7rem', fontSize: '0.8rem', cursor: 'pointer' }}
            >
              + Add video
            </button>
          )}
        </div>
      </div>

      {error && <p style={{ color: '#c0392b' }}>{error}</p>}
      {notice && <p style={{ color: '#2e7d32' }}>{notice}</p>}

      <FormActions
        saving={saving}
        savingLabel="Saving…"
        submitLabel={mode === 'new' ? 'Create post' : 'Save changes'}
        submitDisabled={!!slugError}
        onDelete={mode === 'edit' ? handleDelete : undefined}
        deleting={deleting}
        deleteLabel="Delete post"
      />
    </form>
  )
}
