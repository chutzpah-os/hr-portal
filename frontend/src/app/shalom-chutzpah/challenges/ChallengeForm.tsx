'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { Challenge } from '@/data/challenges'
import { Field, FormActions, FormHeader, LocaleTabBar, inputStyle, useUnsavedChangesGuard } from '../adminFormShared'

const ALL_LOCALES = ['en', 'pt', 'es', 'fr', 'ca'] as const
type Locale = (typeof ALL_LOCALES)[number]

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/
const ROOT_ADVANCED_KEYS = ['benefits', 'roadmap', 'transparency', 'impactMetrics', 'videos', 'faqs', 'fundraisingGoals', 'progress']
const TRANSLATION_ADVANCED_KEYS = ['benefits', 'roadmap', 'transparency', 'impactMetrics', 'fundraisingGoals']

interface TranslationFields {
  tagline: string
  shortDescription: string
  fullDescription: string
  tags: string
  advancedJson: string
}

function emptyTranslation(): TranslationFields {
  return { tagline: '', shortDescription: '', fullDescription: '', tags: '', advancedJson: '' }
}

function advancedJsonFor(source: Record<string, unknown> | undefined, keys: string[]): string {
  if (!source) return ''
  const picked: Record<string, unknown> = {}
  for (const key of keys) {
    if (source[key] !== undefined) picked[key] = source[key]
  }
  return Object.keys(picked).length > 0 ? JSON.stringify(picked, null, 2) : ''
}

function translationFromChallenge(data: Record<string, unknown> | undefined, advancedKeys: string[]): TranslationFields {
  if (!data) return emptyTranslation()
  return {
    tagline: (data.tagline as string) ?? '',
    shortDescription: (data.shortDescription as string) ?? '',
    fullDescription: (data.fullDescription as string) ?? '',
    tags: Array.isArray(data.tags) ? (data.tags as string[]).join(', ') : '',
    advancedJson: advancedJsonFor(data, advancedKeys),
  }
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

interface ChallengeFormProps {
  mode: 'new' | 'edit'
  initialChallenge?: Challenge
  existingIds?: string[]
}

export default function ChallengeForm({ mode, initialChallenge, existingIds }: ChallengeFormProps) {
  const router = useRouter()
  const [id, setId] = useState(initialChallenge?.id ?? '')
  const [idTouched, setIdTouched] = useState(mode === 'edit')
  const [name, setName] = useState(initialChallenge?.name ?? '')
  const [image, setImage] = useState(initialChallenge?.image ?? '')
  const [imageFit, setImageFit] = useState<'contain' | 'cover' | ''>(initialChallenge?.imageFit ?? '')
  const [modalImage, setModalImage] = useState(initialChallenge?.modalImage ?? '')
  const [startDate, setStartDate] = useState(initialChallenge?.startDate ?? '')
  const [endDate, setEndDate] = useState(initialChallenge?.endDate ?? '')
  const [ctaLabel, setCtaLabel] = useState(initialChallenge?.cta?.label ?? '')
  const [ctaHref, setCtaHref] = useState(initialChallenge?.cta?.href ?? '')
  const [ctaExternal, setCtaExternal] = useState(initialChallenge?.cta?.external ?? false)
  const [active, setActive] = useState(initialChallenge?.active !== false)

  const [activeLocales, setActiveLocales] = useState<Locale[]>(() => {
    const extra = (['pt', 'es', 'fr', 'ca'] as const).filter((l) => initialChallenge?.[l])
    return ['en', ...extra]
  })
  const [activeTab, setActiveTab] = useState<Locale>('en')
  const [fields, setFields] = useState<Record<Locale, TranslationFields>>(() => ({
    en: translationFromChallenge(initialChallenge as unknown as Record<string, unknown>, ROOT_ADVANCED_KEYS),
    pt: translationFromChallenge(initialChallenge?.pt as unknown as Record<string, unknown>, TRANSLATION_ADVANCED_KEYS),
    es: translationFromChallenge(initialChallenge?.es as unknown as Record<string, unknown>, TRANSLATION_ADVANCED_KEYS),
    fr: translationFromChallenge(initialChallenge?.fr as unknown as Record<string, unknown>, TRANSLATION_ADVANCED_KEYS),
    ca: translationFromChallenge(initialChallenge?.ca as unknown as Record<string, unknown>, TRANSLATION_ADVANCED_KEYS),
  }))

  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useUnsavedChangesGuard(dirty)

  const takenIds = useMemo(() => new Set((existingIds ?? []).filter((x) => x !== initialChallenge?.id)), [existingIds, initialChallenge])
  const idError =
    id.length === 0 ? null : !SLUG_PATTERN.test(id) ? 'Lowercase letters, numbers and hyphens only.' : takenIds.has(id) ? 'A challenge with this id already exists.' : null

  function updateField<K extends keyof TranslationFields>(locale: Locale, key: K, value: TranslationFields[K]) {
    setDirty(true)
    setFields((prev) => ({ ...prev, [locale]: { ...prev[locale], [key]: value } }))
  }

  function handleNameChange(value: string) {
    setDirty(true)
    setName(value)
    if (!idTouched) setId(slugify(value))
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

  const current = fields[activeTab]
  const advancedKeysLabel = activeTab === 'en' ? ROOT_ADVANCED_KEYS.join(', ') : TRANSLATION_ADVANCED_KEYS.join(', ')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (idError) {
      setError(idError)
      return
    }

    const payload: Record<string, unknown> = {
      id,
      name,
      image: image || undefined,
      imageFit: imageFit || undefined,
      modalImage: modalImage || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
      active,
      cta: ctaLabel && ctaHref ? { label: ctaLabel, href: ctaHref, external: ctaExternal } : undefined,
    }

    for (const locale of activeLocales) {
      const f = fields[locale]
      const translation: Record<string, unknown> = {
        tagline: f.tagline,
        shortDescription: f.shortDescription,
        fullDescription: f.fullDescription,
        tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean),
        advancedJson: f.advancedJson,
      }
      if (locale === 'en') {
        payload.tagline = translation.tagline
        payload.shortDescription = translation.shortDescription
        payload.fullDescription = translation.fullDescription
        payload.tags = translation.tags
        payload.advancedJson = translation.advancedJson
      } else {
        payload[locale] = translation
      }
    }

    setSaving(true)
    try {
      const res = await fetch(mode === 'new' ? '/api/shalom-chutzpah/challenges' : `/api/shalom-chutzpah/challenges/${initialChallenge?.id}`, {
        method: mode === 'new' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.')
        return
      }
      setDirty(false)
      setNotice('Saved — this will go live once the next deploy finishes (usually a minute or two).')
      if (mode === 'new' || data.id !== initialChallenge?.id) {
        router.push(`/shalom-chutzpah/challenges/${data.id}/edit`)
      }
    } catch {
      setError('Network error. Try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!initialChallenge) return
    const ok = window.confirm(`Delete "${initialChallenge.name}"? This can't be undone.`)
    if (!ok) return
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/shalom-chutzpah/challenges/${initialChallenge.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not delete this challenge.')
        return
      }
      setDirty(false)
      router.push('/shalom-chutzpah/challenges')
    } catch {
      setError('Network error. Try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FormHeader backHref="/shalom-chutzpah/challenges" backLabel="← Back to challenges" dirty={dirty} />

      <Field label="Id">
        <input
          value={id}
          onChange={(e) => {
            setDirty(true)
            setIdTouched(true)
            setId(e.target.value)
          }}
          style={{ ...inputStyle, ...(idError ? { borderColor: '#c0392b' } : {}) }}
        />
        {idError && <p style={{ color: '#c0392b', fontSize: '0.8rem', marginTop: '0.3rem' }}>{idError}</p>}
      </Field>

      <Field label="Name">
        <input value={name} onChange={(e) => handleNameChange(e.target.value)} style={inputStyle} />
      </Field>

      <div style={{ display: 'flex', alignItems: 'center', paddingBottom: '0.25rem' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => {
              setDirty(true)
              setActive(e.target.checked)
            }}
          />
          Published (visible on /challenges)
        </label>
      </div>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 160px' }}>
          <Field label="Start date (optional)">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setDirty(true)
                setStartDate(e.target.value)
              }}
              style={inputStyle}
            />
          </Field>
        </div>
        <div style={{ flex: '1 1 160px' }}>
          <Field label="End date (optional)">
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setDirty(true)
                setEndDate(e.target.value)
              }}
              style={inputStyle}
            />
          </Field>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 220px' }}>
          <Field label="Image path (optional)">
            <input
              value={image}
              onChange={(e) => {
                setDirty(true)
                setImage(e.target.value)
              }}
              placeholder="/images/example.png"
              style={inputStyle}
            />
          </Field>
        </div>
        <div style={{ flex: '1 1 140px' }}>
          <Field label="Image fit">
            <select
              value={imageFit}
              onChange={(e) => {
                setDirty(true)
                setImageFit(e.target.value as 'contain' | 'cover' | '')
              }}
              style={inputStyle}
            >
              <option value="">(default)</option>
              <option value="contain">contain</option>
              <option value="cover">cover</option>
            </select>
          </Field>
        </div>
        <div style={{ flex: '1 1 220px' }}>
          <Field label="Modal image (optional)">
            <input
              value={modalImage}
              onChange={(e) => {
                setDirty(true)
                setModalImage(e.target.value)
              }}
              placeholder="/images/example-modal.png"
              style={inputStyle}
            />
          </Field>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 180px' }}>
          <Field label="CTA label (optional)">
            <input
              value={ctaLabel}
              onChange={(e) => {
                setDirty(true)
                setCtaLabel(e.target.value)
              }}
              style={inputStyle}
            />
          </Field>
        </div>
        <div style={{ flex: '1 1 220px' }}>
          <Field label="CTA URL">
            <input
              value={ctaHref}
              onChange={(e) => {
                setDirty(true)
                setCtaHref(e.target.value)
              }}
              style={inputStyle}
            />
          </Field>
        </div>
        <div style={{ flex: '1 1 140px', display: 'flex', alignItems: 'flex-end', paddingBottom: '0.5rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
            <input
              type="checkbox"
              checked={ctaExternal}
              onChange={(e) => {
                setDirty(true)
                setCtaExternal(e.target.checked)
              }}
            />
            Opens in new tab
          </label>
        </div>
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
        <Field label="Tagline">
          <input value={current.tagline} onChange={(e) => updateField(activeTab, 'tagline', e.target.value)} style={inputStyle} />
        </Field>

        <Field label="Short description">
          <textarea value={current.shortDescription} onChange={(e) => updateField(activeTab, 'shortDescription', e.target.value)} rows={2} style={inputStyle} />
        </Field>

        <Field label="Full description">
          <textarea value={current.fullDescription} onChange={(e) => updateField(activeTab, 'fullDescription', e.target.value)} rows={6} style={inputStyle} />
        </Field>

        <Field label="Tags (comma-separated)">
          <input value={current.tags} onChange={(e) => updateField(activeTab, 'tags', e.target.value)} style={inputStyle} />
        </Field>

        <Field label={`Advanced fields (optional — raw JSON: ${advancedKeysLabel})`}>
          <textarea
            value={current.advancedJson}
            onChange={(e) => updateField(activeTab, 'advancedJson', e.target.value)}
            rows={10}
            placeholder={'{\n  "roadmap": [\n    { "phase": "01", "label": "Launch", "description": "...", "year": "2026", "status": "active" }\n  ]\n}'}
            style={{ ...inputStyle, fontFamily: 'monospace' }}
          />
        </Field>
      </div>

      {error && <p style={{ color: '#c0392b' }}>{error}</p>}
      {notice && <p style={{ color: '#2e7d32' }}>{notice}</p>}

      <FormActions
        saving={saving}
        savingLabel="Saving…"
        submitLabel={mode === 'new' ? 'Create challenge' : 'Save changes'}
        submitDisabled={!!idError}
        onDelete={mode === 'edit' ? handleDelete : undefined}
        deleting={deleting}
        deleteLabel="Delete challenge"
      />
    </form>
  )
}
