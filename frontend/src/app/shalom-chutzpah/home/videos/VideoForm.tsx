'use client'

import { useMemo, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import type { HomeVideo } from '@/data/home'
import { Field, FormActions, FormHeader, inputStyle, useUnsavedChangesGuard } from '../../adminFormShared'

function emptyVideo(): HomeVideo {
  return { id: '', title: '', thumbnail: '', publishedAt: '', channelName: 'Problem Solver Foundation', channelId: 'psf', url: '' }
}

function idFromUrl(url: string): string {
  const match = url.match(/(?:v=|\.be\/)([A-Za-z0-9_-]{6,})/)
  return match ? match[1] : ''
}

interface VideoFormProps {
  mode: 'new' | 'edit'
  initialVideo?: HomeVideo
  existingIds?: string[]
}

export default function VideoForm({ mode, initialVideo, existingIds }: VideoFormProps) {
  const router = useRouter()
  const [video, setVideo] = useState<HomeVideo>(() => initialVideo ?? emptyVideo())
  const [idTouched, setIdTouched] = useState(mode === 'edit')
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useUnsavedChangesGuard(dirty)

  const takenIds = useMemo(() => new Set((existingIds ?? []).filter((id) => id !== initialVideo?.id)), [existingIds, initialVideo])
  const idError = video.id.length > 0 && takenIds.has(video.id) ? 'A video with this id already exists.' : null

  function update<K extends keyof HomeVideo>(key: K, value: HomeVideo[K]) {
    setDirty(true)
    setVideo((prev) => ({ ...prev, [key]: value }))
  }

  function handleUrlChange(value: string) {
    update('url', value)
    if (!idTouched) {
      const id = idFromUrl(value)
      if (id) {
        update('id', id)
        if (!video.thumbnail) update('thumbnail', `https://i.ytimg.com/vi/${id}/hqdefault.jpg`)
      }
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (idError) {
      setError(idError)
      return
    }

    setSaving(true)
    try {
      const res = await fetch(mode === 'new' ? '/api/shalom-chutzpah/home-videos' : `/api/shalom-chutzpah/home-videos/${initialVideo?.id}`, {
        method: mode === 'new' ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(video),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Something went wrong.')
        return
      }
      setDirty(false)
      setNotice('Saved — this will go live once the next deploy finishes (usually a minute or two).')
      if (mode === 'new' || data.id !== initialVideo?.id) {
        router.push(`/shalom-chutzpah/home/videos/${data.id}/edit`)
      }
    } catch {
      setError('Network error. Try again.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!initialVideo) return
    const ok = window.confirm(`Remove "${initialVideo.title}"?`)
    if (!ok) return
    setDeleting(true)
    setError(null)
    try {
      const res = await fetch(`/api/shalom-chutzpah/home-videos/${initialVideo.id}`, { method: 'DELETE' })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error ?? 'Could not remove this video.')
        return
      }
      setDirty(false)
      router.push('/shalom-chutzpah/home/videos')
    } catch {
      setError('Network error. Try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <FormHeader backHref="/shalom-chutzpah/home/videos" backLabel="← Back to featured videos" dirty={dirty} />

      <Field label="YouTube URL">
        <input value={video.url} onChange={(e) => handleUrlChange(e.target.value)} placeholder="https://www.youtube.com/watch?v=..." style={inputStyle} />
      </Field>

      <Field label="Video id">
        <input
          value={video.id}
          onChange={(e) => {
            setIdTouched(true)
            update('id', e.target.value)
          }}
          style={{ ...inputStyle, ...(idError ? { borderColor: '#c0392b' } : {}) }}
        />
        {idError && <p style={{ color: '#c0392b', fontSize: '0.8rem', marginTop: '0.3rem' }}>{idError}</p>}
      </Field>

      <Field label="Title">
        <input value={video.title} onChange={(e) => update('title', e.target.value)} style={inputStyle} />
      </Field>

      <Field label="Thumbnail URL">
        <input value={video.thumbnail} onChange={(e) => update('thumbnail', e.target.value)} style={inputStyle} />
      </Field>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 200px' }}>
          <Field label="Channel name">
            <input value={video.channelName} onChange={(e) => update('channelName', e.target.value)} style={inputStyle} />
          </Field>
        </div>
        <div style={{ flex: '1 1 140px' }}>
          <Field label="Channel id">
            <input value={video.channelId} onChange={(e) => update('channelId', e.target.value)} style={inputStyle} />
          </Field>
        </div>
      </div>

      {error && <p style={{ color: '#c0392b' }}>{error}</p>}
      {notice && <p style={{ color: '#2e7d32' }}>{notice}</p>}

      <FormActions
        saving={saving}
        savingLabel="Saving…"
        submitLabel={mode === 'new' ? 'Add video' : 'Save changes'}
        submitDisabled={!!idError}
        onDelete={mode === 'edit' ? handleDelete : undefined}
        deleting={deleting}
        deleteLabel="Remove video"
      />
    </form>
  )
}
