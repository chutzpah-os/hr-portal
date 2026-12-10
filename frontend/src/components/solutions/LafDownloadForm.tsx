'use client'

import { useEffect, useRef, useState } from 'react'
import { useTranslations, useLocale } from 'next-intl'
import { Link } from '@/navigation'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const POLL_INTERVAL_MS = 5000
const GOAL = 1_000_000

const inputStyle: React.CSSProperties = {
  border: '1px solid rgba(10,10,15,0.12)',
  backgroundColor: 'rgb(255,255,255)',
  color: 'var(--white-90)',
}

function Field({
  value,
  onChange,
  placeholder,
  type = 'text',
  autoComplete,
  disabled,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
  type?: string
  autoComplete?: string
  disabled: boolean
}) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required
      disabled={disabled}
      autoComplete={autoComplete}
      className="text-sm px-4 py-2.5 rounded-xl outline-none transition-all duration-200 placeholder:opacity-35 disabled:opacity-50 w-full"
      style={inputStyle}
      onFocus={(e) => (e.currentTarget.style.border = '1px solid rgba(212,119,90,0.45)')}
      onBlur={(e) => (e.currentTarget.style.border = '1px solid rgba(10,10,15,0.12)')}
    />
  )
}

export default function LafDownloadForm() {
  const t = useTranslations('lafDownload')
  const locale = useLocale()

  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [country, setCountry] = useState('')
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot — real visitors never fill this
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [count, setCount] = useState<number | null>(null)
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    let cancelled = false
    async function poll() {
      try {
        const res = await fetch('/api/laf-download', { cache: 'no-store' })
        if (!res.ok) return
        const data = await res.json()
        if (!cancelled && typeof data.count === 'number') setCount(data.count)
      } catch {
        // silent — the counter is cosmetic, not critical path
      }
    }
    poll()
    pollRef.current = setInterval(poll, POLL_INTERVAL_MS)
    return () => {
      cancelled = true
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (status === 'loading' || !consent) return

    if (!firstName.trim() || !lastName.trim() || !country.trim()) return
    if (!EMAIL_REGEX.test(email.trim())) {
      setStatus('error')
      return
    }

    setStatus('loading')
    try {
      const res = await fetch('/api/laf-download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          country: country.trim(),
          email: email.trim(),
          consent,
          locale,
          website,
        }),
      })
      if (!res.ok) {
        setStatus('error')
        return
      }
      const data = await res.json()
      if (typeof data.count === 'number') setCount(data.count)
      setDownloadUrl(data.downloadUrl ?? null)
      setStatus('success')
      if (data.downloadUrl) {
        // Opens in a visible tab (not a silent background download) so it's
        // harder to miss if the person is about to close the original tab.
        window.open(data.downloadUrl, '_blank', 'noopener,noreferrer')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <div
      className="rounded-2xl p-7 md:p-8"
      style={{ backgroundColor: 'rgba(10,10,15,0.02)', border: '1px solid rgba(10,10,15,0.07)' }}
    >
      <p className="text-[0.6rem] uppercase tracking-[0.22em] mb-2 font-medium" style={{ color: 'var(--accent)' }}>
        {t('eyebrow')}
      </p>
      <h2
        className="font-bold leading-tight mb-2"
        style={{ color: 'var(--white-100)', fontSize: 'clamp(1.2rem, 3vw, 1.6rem)', letterSpacing: '-0.02em', fontFamily: 'var(--font-syne)' }}
      >
        {t('title')}
      </h2>
      <p className="text-sm leading-relaxed mb-1" style={{ color: 'var(--white-55)' }}>
        {t('subtitle')}
      </p>
      {count !== null && (
        <div className="mb-6">
          <p className="text-xs" style={{ color: 'var(--white-40)' }}>
            <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{count.toLocaleString(locale)}</span>
            {' / '}
            {GOAL.toLocaleString(locale)} {t('counterUnit')}
          </p>
          <p className="text-[0.68rem] mt-1" style={{ color: 'var(--white-30)' }}>
            {t('counterRemaining', { remaining: Math.max(GOAL - count, 0).toLocaleString(locale) })}
          </p>
          <div
            className="h-1 rounded-full overflow-hidden mt-2"
            style={{ backgroundColor: 'rgba(10,10,15,0.08)', maxWidth: '220px' }}
          >
            <div
              className="h-full rounded-full"
              style={{ width: `${Math.min(Math.max((count / GOAL) * 100, 0.6), 100)}%`, backgroundColor: 'var(--accent)' }}
            />
          </div>
        </div>
      )}

      {status === 'success' ? (
        <div className="mt-4">
          <p className="text-sm font-medium mb-1" style={{ color: 'var(--accent)' }}>
            {t('successTitle')}
          </p>
          <p className="text-sm mb-4" style={{ color: 'var(--white-55)' }}>
            {t('successBody')}
          </p>
          {downloadUrl && (
            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-xs uppercase tracking-widest px-5 py-3 rounded-xl transition-all duration-200"
              style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
              onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.85')}
              onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
            >
              {t('successLink')}
            </a>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 mt-5">
          <input
            type="text"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field value={firstName} onChange={setFirstName} placeholder={t('firstName')} autoComplete="given-name" disabled={status === 'loading'} />
            <Field value={lastName} onChange={setLastName} placeholder={t('lastName')} autoComplete="family-name" disabled={status === 'loading'} />
          </div>
          <Field value={country} onChange={setCountry} placeholder={t('country')} autoComplete="country-name" disabled={status === 'loading'} />
          <Field value={email} onChange={setEmail} placeholder={t('email')} type="email" autoComplete="email" disabled={status === 'loading'} />

          <label className="flex items-start gap-2.5 mt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              required
              disabled={status === 'loading'}
              className="mt-0.5 shrink-0"
              style={{ accentColor: 'var(--accent)' }}
            />
            <span className="text-xs leading-relaxed" style={{ color: 'var(--white-45)' }}>
              {t.rich('consentLabel', {
                privacy: (chunks) => (
                  <Link href="/privacy" target="_blank" className="underline" style={{ color: 'var(--white-55)' }}>
                    {chunks}
                  </Link>
                ),
              })}
            </span>
          </label>

          <button
            type="submit"
            disabled={status === 'loading' || !consent}
            className="text-xs uppercase tracking-widest px-5 py-3 rounded-xl transition-all duration-200 mt-2 disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
            onMouseEnter={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.opacity = '0.85' }}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
          >
            {status === 'loading' ? t('submitting') : t('submit')}
          </button>

          {status === 'error' && (
            <p className="text-xs" style={{ color: 'rgba(180,60,40,0.8)' }}>
              {t('errorGeneric')}
            </p>
          )}
        </form>
      )}
    </div>
  )
}
