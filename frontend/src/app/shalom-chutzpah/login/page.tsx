'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [totp, setTotp] = useState('')
  const [requiresTotp, setRequiresTotp] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/shalom-chutzpah/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, totp: requiresTotp ? totp : undefined }),
      })

      if (res.status === 429) {
        setError('Too many attempts. Try again in a few minutes.')
        return
      }

      const data = await res.json().catch(() => null)

      if (!res.ok) {
        setError(requiresTotp ? 'Invalid code.' : 'Wrong password.')
        return
      }

      if (data?.requiresTotp) {
        setRequiresTotp(true)
        return
      }

      router.push('/shalom-chutzpah/posts')
      router.refresh()
    } catch {
      setError('Something went wrong. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '85vh', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <style>{`
        .login-card { display: flex; width: 100%; max-width: 820px; border-radius: 14px; overflow: hidden; border: 1px solid var(--white-15); box-shadow: 0 24px 60px rgba(10,10,15,0.1); }
        .login-brand { flex: 1 1 50%; padding: 3rem 2.5rem; background: linear-gradient(160deg, var(--accent) 0%, #b85d41 100%); color: #fff; display: flex; flex-direction: column; justify-content: center; gap: 1.75rem; }
        .login-form-panel { flex: 1 1 50%; padding: 3rem 2.5rem; background: rgb(255,255,255); display: flex; flex-direction: column; justify-content: center; }
        @media (max-width: 768px) {
          .login-card { flex-direction: column; }
          .login-brand, .login-form-panel { padding: 2rem 1.5rem; }
        }
      `}</style>

      <div className="login-card">
        <div className="login-brand">
          <div>
            <div style={{ fontSize: '1.6rem', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', lineHeight: 1.15 }}>
              Shalom <span style={{ opacity: 0.75 }}>Chutzpah</span>
            </div>
            <div style={{ fontSize: '0.8rem', opacity: 0.85, marginTop: '0.4rem' }}>
              <span dir="rtl" style={{ fontSize: '1rem' }}>חוצפה</span> — my nickname
            </div>
          </div>

          <div style={{ height: 1, background: 'rgba(255,255,255,0.25)' }} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <p
              style={{
                fontFamily: 'var(--font-playfair, Georgia, serif)',
                fontStyle: 'italic',
                fontSize: '1.15rem',
                lineHeight: 1.4,
                margin: 0,
              }}
            >
              Per Aspera Ad Astra
            </p>
            <div>
              <p dir="rtl" lang="he" style={{ fontSize: '1.3rem', lineHeight: 1.6, margin: 0 }}>
                אם לא אני, מי? ואם לא עכשיו, מתי?
              </p>
              <p style={{ fontSize: '0.78rem', opacity: 0.8, marginTop: '0.35rem' }}>
                If not me, who? If not now, when?
              </p>
            </div>
          </div>
        </div>

        <div className="login-form-panel">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h1 style={{ fontSize: '1.1rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Sign in</h1>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              autoFocus
              disabled={requiresTotp}
              style={{
                padding: '0.75rem',
                background: 'var(--accent-dim)',
                border: '1px solid var(--accent-mid)',
                color: 'inherit',
                borderRadius: 4,
                opacity: requiresTotp ? 0.6 : 1,
              }}
            />
            {requiresTotp && (
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={totp}
                onChange={(e) => setTotp(e.target.value.replace(/\D/g, ''))}
                placeholder="6-digit code"
                autoFocus
                style={{
                  padding: '0.75rem',
                  background: 'var(--accent-dim)',
                  border: '1px solid var(--accent-mid)',
                  color: 'inherit',
                  borderRadius: 4,
                  letterSpacing: '0.3em',
                  textAlign: 'center',
                }}
              />
            )}
            {error && <p style={{ color: '#c0392b', fontSize: '0.85rem' }}>{error}</p>}
            <button
              type="submit"
              disabled={loading || password.length === 0 || (requiresTotp && totp.length !== 6)}
              style={{
                padding: '0.75rem',
                background: 'var(--accent)',
                color: '#fff',
                border: 'none',
                borderRadius: 4,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontSize: '0.85rem',
                cursor: loading ? 'default' : 'pointer',
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? 'Checking…' : requiresTotp ? 'Verify' : 'Enter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
