import { notFound } from 'next/navigation'
import { readLocalExportedArray } from '@/lib/tsDataArray'
import { CHALLENGES_RESOURCE } from '@/lib/challengesFile'
import type { Challenge } from '@/data/challenges'
import ChallengeForm from '../../ChallengeForm'

export default async function EditChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const challenges = readLocalExportedArray<Challenge>('src/data/challenges.ts', CHALLENGES_RESOURCE.exportName)
  const challenge = challenges.find((c) => c.id === id)
  if (!challenge) notFound()

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>Edit: {challenge.name}</h1>
      <ChallengeForm mode="edit" initialChallenge={challenge} existingIds={challenges.map((c) => c.id)} />
    </div>
  )
}
