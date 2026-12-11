'use client'

import { useMemo, useState, type CSSProperties, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { FAQ, PostCategory } from '@/lib/blog'

const ALL_LOCALES = ['en', 'pt', 'es', 'fr', 'ca'] as const
type Locale = (typeof ALL_LOCALES)[number]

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

function slugify(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

interface PostFormProps {
  mode: 'new' | 'edit'
  initialSlug?: string
  initialLocales?: Partial<Record<Locale, LocaleFields>>
}

export default function PostForm({ mode, initialSlug, initialLocales }: PostFormProps) {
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
  const [notice, setNotice] = useState<string | null>(null)

  const availableToAdd = useMemo(() => ALL_LOCALES.filter((l) => !activeLocales.includes(l)), [activeLocales])

  function updateField<K extends keyof LocaleFields>(locale: Locale, key: K, value: LocaleFields[K]) {
    setFields((prev) => ({ ...prev, [locale]: { ...prev[locale], [key]: value } }))
  }

  function handleTitleChange(value: string) {
    updateField('en', 'title', value)
    if (!slugTouched) setSlug(slugify(value))
  }

  function addLocale(locale: Locale) {
    setActiveLocales((prev) => [...prev, locale])
    setActiveTab(locale)
  }

  function removeLocale(locale: Locale) {
    if (locale === 'en') return
    setActiveLocales((prev) => prev.filter((l) => l !== locale))
    if (activeTab === locale) setActiveTab('en')
  }

  function addFaq(locale: Locale) {
    setFields((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], faqs: [...prev[locale].faqs, { question: '', answer: '' }] },
    }))
  }

  function updateFaq(locale: Locale, index: number, key: keyof FAQ, value: string) {
    setFields((prev) => {
      const faqs = [...prev[locale].faqs]
      faqs[index] = { ...faqs[index], [key]: value }
      return { ...prev, [locale]: { ...prev[locale], faqs } }
    })
  }

  function removeFaq(locale: Locale, index: number) {
    setFields((prev) => ({
      ...prev,
      [locale]: { ...prev[locale], faqs: prev[locale].faqs.filter((_, i) => i !== index) },
    }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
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
      }
    }

    try {
      const res = await fetch(mode === 'new' ? '/api/admin/posts' : `/api/admin/posts/${initialSlug}`, {
        method: mode === 'new' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug, locales: payloadLocales }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.')
        return
      }
      setNotice('Saved — this will go live once the next deploy finishes (usually a minute or two).')
      if (mode === 'new') router.push(`/admin/posts/${slug}/edit`)
    } catch {
      setError('Network error. Try again.')
    } finally {
      setSaving(false)
    }
  }

  const current = fields[activeTab]

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div>
        <label style={labelStyle}>Slug</label>
        <input
          value={slug}
          disabled={mode === 'edit'}
          onChange={(e) => {
            setSlug(e.target.value)
            setSlugTouched(true)
          }}
          style={inputStyle}
        />
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid rgba(240,240,250,0.15)', paddingBottom: '0.5rem', flexWrap: 'wrap' }}>
        {activeLocales.map((locale) => (
          <div key={locale} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
            <button
              type="button"
              onClick={() => setActiveTab(locale)}
              style={{
                textTransform: 'uppercase',
                padding: '0.3rem 0.7rem',
                background: activeTab === locale ? 'rgba(240,240,250,0.9)' : 'transparent',
                color: activeTab === locale ? '#000' : 'inherit',
                border: '1px solid rgba(240,240,250,0.3)',
                cursor: 'pointer',
              }}
            >
              {locale}
            </button>
            {locale !== 'en' && (
              <button
                type="button"
                onClick={() => removeLocale(locale)}
                style={{ background: 'none', border: 'none', color: 'inherit', opacity: 0.6, cursor: 'pointer' }}
              >
                ×
              </button>
            )}
          </div>
        ))}
        {availableToAdd.map((locale) => (
          <button
            key={locale}
            type="button"
            onClick={() => addLocale(locale)}
            style={{
              textTransform: 'uppercase',
              padding: '0.3rem 0.7rem',
              background: 'none',
              border: '1px dashed rgba(240,240,250,0.3)',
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

        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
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

        <div>
          <label style={labelStyle}>Groups (comma-separated, e.g. &quot;Cybersecurity/DLP&quot;)</label>
          <input value={current.groups} onChange={(e) => updateField(activeTab, 'groups', e.target.value)} style={inputStyle} />
        </div>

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
                border: '1px solid rgba(240,240,250,0.1)',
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
            style={{ background: 'none', border: '1px dashed rgba(240,240,250,0.3)', color: 'inherit', padding: '0.3rem 0.7rem', fontSize: '0.8rem', cursor: 'pointer' }}
          >
            + Add FAQ
          </button>
        </div>

        <div>
          <label style={labelStyle}>Content (markdown)</label>
          <textarea
            value={current.content}
            onChange={(e) => updateField(activeTab, 'content', e.target.value)}
            rows={16}
            style={{ ...inputStyle, fontFamily: 'monospace' }}
          />
        </div>
      </div>

      {error && <p style={{ color: '#ff6b6b' }}>{error}</p>}
      {notice && <p style={{ color: '#6bff95' }}>{notice}</p>}

      <button
        type="submit"
        disabled={saving}
        style={{
          alignSelf: 'flex-start',
          padding: '0.7rem 1.5rem',
          background: 'rgba(240,240,250,0.9)',
          color: '#000',
          border: 'none',
          cursor: saving ? 'default' : 'pointer',
          opacity: saving ? 0.6 : 1,
        }}
      >
        {saving ? 'Saving…' : mode === 'new' ? 'Create post' : 'Save changes'}
      </button>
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
  background: 'rgba(240,240,250,0.05)',
  border: '1px solid rgba(240,240,250,0.2)',
  color: 'inherit',
}
