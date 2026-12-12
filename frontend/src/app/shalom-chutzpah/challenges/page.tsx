import { readLocalExportedArray } from '@/lib/tsDataArray'
import { CHALLENGES_RESOURCE } from '@/lib/challengesFile'
import type { Challenge } from '@/data/challenges'
import ResourceList from '../ResourceList'

export default function ChallengesPage() {
  const challenges = readLocalExportedArray<Challenge>('src/data/challenges.ts', CHALLENGES_RESOURCE.exportName)
  const rows = challenges.map((c) => ({
    id: c.id,
    title: c.name,
    subtitle: c.active === false ? 'hidden' : 'published',
  }))

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>Challenges</h1>
      <ResourceList rows={rows} basePath="/shalom-chutzpah/challenges" newLabel="New challenge" emptyLabel="No challenges yet." />
    </div>
  )
}
