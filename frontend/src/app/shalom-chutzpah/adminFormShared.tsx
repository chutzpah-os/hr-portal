'use client'

// Shared primitives for every admin resource form (posts, books, about
// chapters, products, challenges, home) — style constants, the
// unsaved-changes guard, the image-upload helper, and the locale-tab bar
// used by every module with per-locale translations.

import { useEffect, type CSSProperties, type ReactNode } from 'react'
import Link from 'next/link'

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

// Warn before closing/reloading the tab, and before following an in-app
// link, while there are unsaved changes. Click interception works
// regardless of which component rendered the anchor (e.g. the sidebar).
export function useUnsavedChangesGuard(dirty: boolean) {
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
