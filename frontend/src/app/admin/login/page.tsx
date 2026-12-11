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
      const res = await fetch('/api/admin/login', {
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

      router.push('/admin/posts')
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
        <h1 style={{ fontSize: '1.1rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Admin</h1>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          autoFocus
          style={{
            padding: '0.75rem',
            background: 'rgba(240,240,250,0.05)',
            border: '1px solid rgba(240,240,250,0.2)',
            color: 'inherit',
          }}
        />
        {error && <p style={{ color: '#ff6b6b', fontSize: '0.85rem' }}>{error}</p>}
        <button
          type="submit"
          disabled={loading || password.length === 0}
          style={{
            padding: '0.75rem',
            background: 'rgba(240,240,250,0.9)',
            color: '#000',
            border: 'none',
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
