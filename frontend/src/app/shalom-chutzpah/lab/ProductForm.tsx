'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { Product, StartupStage } from '@/data/solutions'
import { Field, FormActions, FormHeader, LocaleTabBar, inputStyle, useUnsavedChangesGuard } from '../adminFormShared'

const ALL_LOCALES = ['en', 'pt', 'es', 'fr', 'ca'] as const
type Locale = (typeof ALL_LOCALES)[number]

const STAGES: StartupStage[] = ['Ideation', 'Validation', 'MVP', 'Early Traction', 'PMF', 'Growth', 'Scale']
const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

interface TranslationFields {
  tagline: string
  shortDescription: string
  fullDescription: string
  lafDescription: string
  tags: string
  metricsJson: string
}

function emptyTranslation(): TranslationFields {
  return { tagline: '', shortDescription: '', fullDescription: '', lafDescription: '', tags: '', metricsJson: '' }
}

function translationFromProduct(data?: { tagline: string; shortDescription: string; fullDescription: string; lafDescription?: string; tags: string[]; metrics?: { label: string; value: string }[] }): TranslationFields {
  if (!data) return emptyTranslation()
  return {
    tagline: data.tagline,
    shortDescription: data.shortDescription,
    fullDescription: data.fullDescription,
    lafDescription: data.lafDescription ?? '',
    tags: data.tags.join(', '),
    metricsJson: data.metrics ? JSON.stringify(data.metrics, null, 2) : '',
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

interface ProductFormProps {
  mode: 'new' | 'edit'
  initialProduct?: Product
  existingIds?: string[]
}

export default function ProductForm({ mode, initialProduct, existingIds }: ProductFormProps) {
  const router = useRouter()
  const [id, setId] = useState(initialProduct?.id ?? '')
  const [idTouched, setIdTouched] = useState(mode === 'edit')
  const [name, setName] = useState(initialProduct?.name ?? '')
  const [status, setStatus] = useState<StartupStage>(initialProduct?.status ?? 'Ideation')
  const [image, setImage] = useState(initialProduct?.image ?? '')
  const [imageFit, setImageFit] = useState<'contain' | 'cover' | ''>(initialProduct?.imageFit ?? '')
  const [modalImage, setModalImage] = useState(initialProduct?.modalImage ?? '')
  const [ctaLabel, setCtaLabel] = useState(initialProduct?.cta?.label ?? '')
  const [ctaHref, setCtaHref] = useState(initialProduct?.cta?.href ?? '')
  const [ctaExternal, setCtaExternal] = useState(initialProduct?.cta?.external ?? false)
  const [active, setActive] = useState(initialProduct?.active !== false)

  const [activeLocales, setActiveLocales] = useState<Locale[]>(() => {
    const extra = (['pt', 'es', 'fr', 'ca'] as const).filter((l) => initialProduct?.[l])
    return ['en', ...extra]
  })
  const [activeTab, setActiveTab] = useState<Locale>('en')
  const [fields, setFields] = useState<Record<Locale, TranslationFields>>(() => ({
    en: translationFromProduct(initialProduct),
    pt: translationFromProduct(initialProduct?.pt),
    es: translationFromProduct(initialProduct?.es),
    fr: translationFromProduct(initialProduct?.fr),
    ca: translationFromProduct(initialProduct?.ca),
  }))

  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useUnsavedChangesGuard(dirty)

  const takenIds = useMemo(() => new Set((existingIds ?? []).filter((x) => x !== initialProduct?.id)), [existingIds, initialProduct])
  const idError =
    id.length === 0 ? null : !SLUG_PATTERN.test(id) ? 'Lowercase letters, numbers and hyphens only.' : takenIds.has(id) ? 'A product with this id already exists.' : null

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
      status,
      image: image || undefined,
      imageFit: imageFit || undefined,
      modalImage: modalImage || undefined,
      active,
      cta: ctaLabel && ctaHref ? { label: ctaLabel, href: ctaHref, external: ctaExternal } : undefined,
    }

    for (const locale of activeLocales) {
      const f = fields[locale]
      let metrics: unknown
      if (f.metricsJson.trim()) {
        try {
          metrics = JSON.parse(f.metricsJson)
        } catch {
          setError(`Invalid metrics JSON in the "${locale}" tab.`)
          return
        }
      }
      const translation = {
        tagline: f.tagline,
        shortDescription: f.shortDescription,
        fullDescription: f.fullDescription,
        lafDescription: f.lafDescription || undefined,
        tags: f.tags.split(',').map((t) => t.trim()).filter(Boolean),
        metrics,
      }
      if (locale === 'en') Object.assign(payload, translation)
      else payload[locale] = translation
    }

    setSaving(true)
    try {
      const res = await fetch(mode === 'new' ? '/api/shalom-chutzpah/lab' : `/api/shalom-chutzpah/lab/${initialProduct?.id}`, {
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
      if (mode === 'new' || data.id !== initialProduct?.id) {
        router.push(`/shalom-chutzpah/lab/${data.id}/edit`)
      }
    } catch {
      setError('Network error. Try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!initialProduct) return
    const ok = window.confirm(`Delete "${initialProduct.name}"? This can't be undone.`)
    if (!ok) return
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/shalom-chutzpah/lab/${initialProduct.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not delete this product.')
        return
      }
      setDirty(false)
      router.push('/shalom-chutzpah/lab')
    } catch {
      setError('Network error. Try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FormHeader backHref="/shalom-chutzpah/lab" backLabel="← Back to lab" dirty={dirty} />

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

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 180px' }}>
          <Field label="Stage">
            <select
              value={status}
              onChange={(e) => {
                setDirty(true)
                setStatus(e.target.value as StartupStage)
              }}
              style={inputStyle}
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div style={{ flex: '1 1 160px', display: 'flex', alignItems: 'flex-end', paddingBottom: '0.5rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => {
                setDirty(true)
                setActive(e.target.checked)
              }}
            />
            Published (visible on /solutions)
          </label>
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

        <Field label="LAF description (optional — dedicated sub-page copy)">
          <textarea value={current.lafDescription} onChange={(e) => updateField(activeTab, 'lafDescription', e.target.value)} rows={3} style={inputStyle} />
        </Field>

        <Field label="Tags (comma-separated)">
          <input value={current.tags} onChange={(e) => updateField(activeTab, 'tags', e.target.value)} style={inputStyle} />
        </Field>

        <Field label="Metrics (optional — JSON array of {label, value})">
          <textarea
            value={current.metricsJson}
            onChange={(e) => updateField(activeTab, 'metricsJson', e.target.value)}
            rows={4}
            placeholder={'[\n  { "label": "Status", "value": "In Production" }\n]'}
            style={{ ...inputStyle, fontFamily: 'monospace' }}
          />
        </Field>
      </div>

      {error && <p style={{ color: '#c0392b' }}>{error}</p>}
      {notice && <p style={{ color: '#2e7d32' }}>{notice}</p>}

      <FormActions
        saving={saving}
        savingLabel="Saving…"
        submitLabel={mode === 'new' ? 'Create product' : 'Save changes'}
        submitDisabled={!!idError}
        onDelete={mode === 'edit' ? handleDelete : undefined}
        deleting={deleting}
        deleteLabel="Delete product"
      />
    </form>
  )
}
