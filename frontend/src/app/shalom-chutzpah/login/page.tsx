'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AdminLoginPage() {
  const router = useRouter()
  const [password, setPassword] = useState('')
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
        body: JSON.stringify({ password }),
      })

      if (res.status === 429) {
        setError('Too many attempts. Try again in a few minutes.')
        return
      }
      if (!res.ok) {
        setError('Wrong password.')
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
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: 280 }}
      >
        <h1 style={{ fontSize: '1.1rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Sign in</h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          autoFocus
          style={{
            padding: '0.75rem',
            background: 'var(--accent-dim)',
            border: '1px solid var(--accent-mid)',
            color: 'inherit',
            borderRadius: 4,
          }}
        />
        {error && <p style={{ color: '#c0392b', fontSize: '0.85rem' }}>{error}</p>}
        <button
          type="submit"
          disabled={loading || password.length === 0}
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
          {loading ? 'Checking…' : 'Enter'}
        </button>
      </form>
    </div>
  )
}
