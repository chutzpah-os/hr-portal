'use client'

// Shared primitives for every admin resource form (posts, books, about
// chapters, products, challenges, home) — style constants, the
// unsaved-changes guard, the image-upload helper, and the locale-tab bar
// used by every module with per-locale translations.

import { useCallback, useEffect, useRef, useState, type ChangeEvent, type CSSProperties, type ReactNode } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export const labelStyle: CSSProperties = {
  display: 'block',
  fontSize: '0.75rem',
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  opacity: 0.7,
  marginBottom: '0.3rem',
}

// 16px is a floor, not a style choice: iOS Safari auto-zooms the whole page
// in on focus for any input/textarea/select under that size, which is what
// produces the "stuck zoomed in, have to zoom back out" loop on a phone.
export const inputStyle: CSSProperties = {
  width: '100%',
  maxWidth: '100%',
  boxSizing: 'border-box',
  padding: '0.6rem',
  fontSize: '16px',
  background: 'var(--accent-dim)',
  border: '1px solid var(--accent-mid)',
  borderRadius: 4,
  color: 'inherit',
}

export const smallButtonStyle: CSSProperties = {
  fontSize: '0.75rem',
  background: 'none',
  border: '1px solid var(--white-30)',
  borderRadius: 4,
  padding: '0.3rem 0.7rem',
  cursor: 'pointer',
  color: 'inherit',
  whiteSpace: 'nowrap',
}

export const submitButtonStyle = (disabled: boolean): CSSProperties => ({
  padding: '0.7rem 1.5rem',
  background: 'var(--accent)',
  color: '#fff',
  border: 'none',
  borderRadius: 4,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontSize: '0.85rem',
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.6 : 1,
})

export const dangerButtonStyle = (disabled: boolean): CSSProperties => ({
  padding: '0.7rem 1.2rem',
  background: 'none',
  color: '#c0392b',
  border: '1px solid #c0392b',
  borderRadius: 4,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontSize: '0.85rem',
  cursor: disabled ? 'default' : 'pointer',
  opacity: disabled ? 0.6 : 1,
})

function ConfirmLeaveDialog({ onCancel, onConfirm }: { onCancel: () => void; onConfirm: () => void }) {
  return (
    <div
      role="presentation"
      onClick={onCancel}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(10,10,15,0.45)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 9999,
      }}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'rgb(255,255,255)',
          color: 'var(--white-100)',
          border: '1px solid var(--white-15)',
          borderRadius: 8,
          padding: '1.5rem',
          width: '100%',
          maxWidth: 360,
          boxShadow: '0 12px 40px rgba(10,10,15,0.25)',
        }}
      >
        <p style={{ margin: '0 0 1.25rem', fontSize: '0.9rem', lineHeight: 1.5 }}>
          You have unsaved changes. Leave without saving?
        </p>
        <div style={{ display: 'flex', gap: '0.6rem', justifyContent: 'flex-end' }}>
          <button type="button" onClick={onCancel} style={smallButtonStyle}>
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            style={{ ...smallButtonStyle, background: 'var(--accent)', color: '#fff', borderColor: 'var(--accent)' }}
          >
            Leave
          </button>
        </div>
      </div>
    </div>
  )
}

// Warn before closing/reloading the tab, and before following an in-app
// link, while there are unsaved changes. Click interception works
// regardless of which component rendered the anchor (e.g. the sidebar).
// The in-app prompt is a React-rendered dialog (styled to match the admin
// panel) rather than window.confirm(), which Chrome/Firefox render as a
// generic, unstyleable browser dialog. It's mounted imperatively into its
// own DOM node outside the caller's render tree, via a one-off createRoot,
// so every form that calls this hook gets it for free without having to
// render anything extra itself. The actual tab-close/reload warning below
// still has to go through the native beforeunload dialog — browsers ignore
// any custom text or styling for that one by design.
export function useUnsavedChangesGuard(dirty: boolean) {
  const router = useRouter()
  const rootRef = useRef<Root | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const pendingRef = useRef(false)

  const teardown = useCallback(() => {
    rootRef.current?.unmount()
    rootRef.current = null
    containerRef.current?.remove()
    containerRef.current = null
    pendingRef.current = false
  }, [])

  const confirmLeave = useCallback((): Promise<boolean> => {
    return new Promise((resolve) => {
      const el = document.createElement('div')
      document.body.appendChild(el)
      containerRef.current = el
      const root = createRoot(el)
      rootRef.current = root
      const finish = (result: boolean) => {
        teardown()
        resolve(result)
      }
      root.render(<ConfirmLeaveDialog onCancel={() => finish(false)} onConfirm={() => finish(true)} />)
    })
  }, [teardown])

  useEffect(() => {
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      if (!dirty) return
      e.preventDefault()
      e.returnValue = ''
    }
    function handleClick(e: MouseEvent) {
      if (!dirty || pendingRef.current) return
      const anchor = (e.target as HTMLElement)?.closest('a')
      if (!anchor) return
      const href = anchor.getAttribute('href')
      if (!href || !href.startsWith('/') || anchor.target === '_blank') return
      if (href === window.location.pathname) return
      e.preventDefault()
      e.stopImmediatePropagation()
      pendingRef.current = true
      confirmLeave().then((ok) => {
        if (ok) router.push(href)
      })
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    document.addEventListener('click', handleClick, true)
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
      document.removeEventListener('click', handleClick, true)
      teardown()
    }
  }, [dirty, confirmLeave, router, teardown])
}

export async function uploadImage(file: File, slugHint: string): Promise<string> {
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

interface ImageFieldProps {
  label: string
  value: string
  onChange: (path: string) => void
  /** Passed through to uploadImage() as a filename hint. */
  slugHint: string
  /** CSS aspect-ratio for the preview box, e.g. '3 / 4' for a portrait cover. Defaults to a landscape 4:3. */
  aspectRatio?: string
  /** Preview box's own max-width — it still shrinks to fit a narrow screen. Defaults to 220px. */
  maxPreviewWidth?: number
}

// Upload/replace/remove control for a single image path, shared by every
// module that stores an image as a repo-relative path (book covers, chapter
// images, product/challenge images). Uploads go through uploadImage(), which
// already compresses server-side — this component just wires the UI. The
// preview is an aspect-ratio box capped by maxPreviewWidth, not a fixed pixel
// thumbnail, so it scales down cleanly on narrow screens instead of forcing
// horizontal overflow.
export function ImageField({ label, value, onChange, slugHint, aspectRatio = '4 / 3', maxPreviewWidth = 220 }: ImageFieldProps) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setError(null)
    try {
      const path = await uploadImage(file, slugHint || 'image')
      onChange(path)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Field label={label}>
      <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/gif" onChange={handleFile} style={{ display: 'none' }} />
      {value ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <div
            style={{
              width: '100%',
              maxWidth: maxPreviewWidth,
              aspectRatio,
              borderRadius: 6,
              border: '1px solid var(--white-15)',
              overflow: 'hidden',
              background: 'var(--accent-dim)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={value} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--white-60)', wordBreak: 'break-all' }}>{value}</span>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} style={smallButtonStyle}>
              {uploading ? 'Uploading…' : 'Replace'}
            </button>
            <button type="button" onClick={() => onChange('')} style={{ ...smallButtonStyle, color: '#c0392b', borderColor: '#c0392b' }}>
              Remove
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} style={smallButtonStyle}>
          {uploading ? 'Uploading…' : '+ Upload image'}
        </button>
      )}
      {error && <p style={{ color: '#c0392b', fontSize: '0.8rem', marginTop: '0.3rem' }}>{error}</p>}
    </Field>
  )
}

interface TagsFieldProps {
  label: string
  values: string[]
  onChange: (values: string[]) => void
  suggestions?: string[]
  placeholder?: string
}

// Free-form tag add/remove with existing-value suggestions via a datalist —
// shared by any module that needs an open-ended list of strings (book
// topics, blog groups) rather than a fixed enum.
export function TagsField({ label, values, onChange, suggestions, placeholder }: TagsFieldProps) {
  const [draft, setDraft] = useState('')
  const datalistId = `tags-${label.replace(/\s+/g, '-').toLowerCase()}`

  function addTag(raw: string) {
    const trimmed = raw.trim()
    if (!trimmed || values.includes(trimmed)) return
    onChange([...values, trimmed])
    setDraft('')
  }

  function removeTag(tag: string) {
    onChange(values.filter((v) => v !== tag))
  }

  return (
    <Field label={label}>
      {values.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
          {values.map((tag) => (
            <span
              key={tag}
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
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', opacity: 0.7, lineHeight: 1 }}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
        <input
          list={datalistId}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addTag(draft)
            }
          }}
          placeholder={placeholder ?? 'Select existing or type a new one'}
          style={{ ...inputStyle, flex: '1 1 200px' }}
        />
        <button
          type="button"
          onClick={() => addTag(draft)}
          style={{ padding: '0 0.9rem', background: 'var(--accent)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '0.85rem' }}
        >
          + Add
        </button>
      </div>
      <datalist id={datalistId}>
        {(suggestions ?? []).filter((s) => !values.includes(s)).map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
    </Field>
  )
}

interface FormHeaderProps {
  backHref: string
  backLabel: string
  dirty: boolean
}

export function FormHeader({ backHref, backLabel, dirty }: FormHeaderProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
      <Link href={backHref} style={{ fontSize: '0.85rem', color: 'var(--white-60)', textDecoration: 'none' }}>
        {backLabel}
      </Link>
      {dirty && <span style={{ fontSize: '0.8rem', color: 'var(--accent)' }}>● Unsaved changes</span>}
    </div>
  )
}

interface LocaleTabBarProps<L extends string> {
  allLocales: readonly L[]
  requiredLocale: L
  activeLocales: L[]
  activeTab: L
  onSelect: (locale: L) => void
  onAdd: (locale: L) => void
  onRemove: (locale: L) => void
}

// Required-locale-first tab bar with removable pills, shared by every
// module that has per-locale translations (posts already used this shape
// inline; About/Solutions/Challenges reuse it verbatim).
export function LocaleTabBar<L extends string>({
  allLocales,
  requiredLocale,
  activeLocales,
  activeTab,
  onSelect,
  onAdd,
  onRemove,
}: LocaleTabBarProps<L>) {
  const availableToAdd = allLocales.filter((l) => !activeLocales.includes(l))
  return (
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
              onClick={() => onSelect(locale)}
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
            {locale !== requiredLocale && (
              <button
                type="button"
                onClick={() => onRemove(locale)}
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
          onClick={() => onAdd(locale)}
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
  )
}

interface FormActionsProps {
  saving: boolean
  savingLabel: string
  submitLabel: string
  submitDisabled?: boolean
  onDelete?: () => void
  deleting?: boolean
  deleteLabel?: string
}

export function FormActions({ saving, savingLabel, submitLabel, submitDisabled, onDelete, deleting, deleteLabel }: FormActionsProps) {
  return (
    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
      <button type="submit" disabled={saving || submitDisabled} style={submitButtonStyle(saving || !!submitDisabled)}>
        {saving ? savingLabel : submitLabel}
      </button>
      {onDelete && (
        <button type="button" onClick={onDelete} disabled={deleting} style={dangerButtonStyle(!!deleting)}>
          {deleting ? 'Deleting…' : deleteLabel ?? 'Delete'}
        </button>
      )}
    </div>
  )
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {children}
    </div>
  )
}
