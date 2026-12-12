// Generic "read file / commit file via the GitHub REST API" helper — the
// storage backend for admin modules that edit real repo files (blog posts
// today; solutions.ts/challenges.ts/portfolio.ts/writing.ts in future
// modules). Node runtime only (uses Buffer) — never import from middleware.

const OWNER = 'chutzpah-os'
const REPO = 'hr-portal'
const BRANCH = 'main'
const API_BASE = 'https://api.github.com'

export interface GitHubFile {
  content: string
  sha: string
}

function authHeaders(): HeadersInit {
  const token = process.env.GITHUB_API_TOKEN
  if (!token) throw new Error('GITHUB_API_TOKEN is not set')
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  }
}

export async function getFile(repoPath: string): Promise<GitHubFile | null> {
  const res = await fetch(`${API_BASE}/repos/${OWNER}/${REPO}/contents/${repoPath}?ref=${BRANCH}`, {
    headers: authHeaders(),
    cache: 'no-store',
  })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`GitHub getFile failed for ${repoPath}: ${res.status} ${await res.text()}`)

  const data = await res.json()
  return { content: Buffer.from(data.content, 'base64').toString('utf8'), sha: data.sha }
}

export interface CommitFileInput {
  path: string
  content: string
  /** Current blob sha, required by GitHub's API when updating an existing file. Omit when creating. */
  sha?: string
}

// v1: sequential single-file commits — NOT atomic across files. Fine today
// since nothing calls this with more than one file; a future module needing
// true atomicity should upgrade the internals to the Git Data API
// (blobs/tree/commit/ref) without changing this call signature.
export async function commitFiles(files: CommitFileInput[], message: string): Promise<void> {
  for (const file of files) {
    const res = await fetch(`${API_BASE}/repos/${OWNER}/${REPO}/contents/${file.path}`, {
      method: 'PUT',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        content: Buffer.from(file.content, 'utf8').toString('base64'),
        branch: BRANCH,
        ...(file.sha ? { sha: file.sha } : {}),
      }),
    })
    if (!res.ok) {
      throw new Error(`GitHub commitFiles failed for ${file.path}: ${res.status} ${await res.text()}`)
    }
  }
}

// For binary uploads (images) where content is already base64-encoded —
// unlike commitFiles, never re-encodes. Always a create (no sha support):
// callers must generate a path that can't collide with an existing file.
export async function commitBinaryFile(path: string, base64Content: string, message: string): Promise<void> {
  const res = await fetch(`${API_BASE}/repos/${OWNER}/${REPO}/contents/${path}`, {
    method: 'PUT',
    headers: { ...authHeaders(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, content: base64Content, branch: BRANCH }),
  })
  if (!res.ok) {
    throw new Error(`GitHub commitBinaryFile failed for ${path}: ${res.status} ${await res.text()}`)
  }
}

export interface DeleteFileInput {
  path: string
  sha: string
}

// Same non-atomicity caveat as commitFiles.
export async function deleteFiles(files: DeleteFileInput[], message: string): Promise<void> {
  for (const file of files) {
    const res = await fetch(`${API_BASE}/repos/${OWNER}/${REPO}/contents/${file.path}`, {
      method: 'DELETE',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, sha: file.sha, branch: BRANCH }),
    })
    if (!res.ok) {
      throw new Error(`GitHub deleteFiles failed for ${file.path}: ${res.status} ${await res.text()}`)
    }
  }
}
