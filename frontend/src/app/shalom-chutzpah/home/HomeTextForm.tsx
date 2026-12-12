'use client'

import { useState, type FormEvent } from 'react'
import type { MessageLocale } from '@/lib/messagesJson'
import { Field, FormActions, FormHeader, inputStyle, useUnsavedChangesGuard } from '../adminFormShared'

const LOCALES: MessageLocale[] = ['en', 'pt', 'es', 'fr', 'ca']

function humanize(key: string): string {
  return key
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([a-zA-Z])(\d)/g, '$1 $2')
    .replace(/^./, (c) => c.toUpperCase())
}

interface HomeTextFormProps {
  initialValues: Record<MessageLocale, Record<string, string>>
  fieldKeys: string[]
}

export default function HomeTextForm({ initialValues, fieldKeys }: HomeTextFormProps) {
  const [values, setValues] = useState(initialValues)
  const [activeTab, setActiveTab] = useState<MessageLocale>('en')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useUnsavedChangesGuard(dirty)

  function update(locale: MessageLocale, key: string, value: string) {
    setDirty(true)
    setValues((prev) => ({ ...prev, [locale]: { ...prev[locale], [key]: value } }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    setSaving(true)
    try {
      const res = await fetch('/api/shalom-chutzpah/home-text', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locales: values }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.')
        return
      }
      setDirty(false)
      setNotice('Saved — this will go live once the next deploy finishes (usually a minute or two).')
    } catch {
      setError('Network error. Try again.')
    } finally {
      setSaving(false)
    }
  }

  const current = values[activeTab]

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FormHeader backHref="/shalom-chutzpah" backLabel="← Back to dashboard" dirty={dirty} />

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

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {fieldKeys.map((key) => (
          <Field key={key} label={humanize(key)}>
            <textarea value={current[key] ?? ''} onChange={(e) => update(activeTab, key, e.target.value)} rows={2} style={inputStyle} />
          </Field>
        ))}
      </div>

      {error && <p style={{ color: '#c0392b' }}>{error}</p>}
      {notice && <p style={{ color: '#2e7d32' }}>{notice}</p>}

      <FormActions saving={saving} savingLabel="Saving…" submitLabel="Save changes" />
    </form>
  )
}
