import { readLocalExportedArray } from '@/lib/tsDataArray'
import { CHALLENGES_RESOURCE } from '@/lib/challengesFile'
import type { Challenge } from '@/data/challenges'
import ChallengeForm from '../ChallengeForm'

export default function NewChallengePage() {
  const challenges = readLocalExportedArray<Challenge>('src/data/challenges.ts', CHALLENGES_RESOURCE.exportName)
  return <ChallengeForm mode="new" existingIds={challenges.map((c) => c.id)} />
}
