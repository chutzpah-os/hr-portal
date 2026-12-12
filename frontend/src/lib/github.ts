// Generic "read file / commit file via the GitHub REST API" helper — the
// storage backend for every admin module that edits real repo files (blog
// posts, the .ts data-array modules, messages/*.json). Node runtime only
// (uses Buffer) — never import from middleware.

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

async function githubJson(url: string, init?: RequestInit): Promise<unknown> {
  const res = await fetch(url, { ...init, headers: { ...authHeaders(), ...(init?.headers ?? {}) }, cache: 'no-store' })
  if (!res.ok) throw new Error(`GitHub API ${res.status} on ${url}: ${await res.text()}`)
  return res.json()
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
  /** Expected current blob sha. If provided and it no longer matches HEAD, the whole commit is rejected as a conflict. Omit for new files. */
  sha?: string
}

export interface DeleteFileInput {
  path: string
  sha: string
}

interface HeadRef {
  commitSha: string
  treeSha: string
}

async function getHeadRef(): Promise<HeadRef> {
  const ref = (await githubJson(`${API_BASE}/repos/${OWNER}/${REPO}/git/ref/heads/${BRANCH}`)) as { object: { sha: string } }
  const commitSha = ref.object.sha
  const commit = (await githubJson(`${API_BASE}/repos/${OWNER}/${REPO}/git/commits/${commitSha}`)) as { tree: { sha: string } }
  return { commitSha, treeSha: commit.tree.sha }
}

// Flat path -> blob sha map for every file in the tree, used to detect
// conflicts against a single consistent snapshot of HEAD.
async function getTreeEntries(treeSha: string): Promise<Map<string, string>> {
  const tree = (await githubJson(`${API_BASE}/repos/${OWNER}/${REPO}/git/trees/${treeSha}?recursive=1`)) as {
    tree: { path: string; type: string; sha: string }[]
  }
  const map = new Map<string, string>()
  for (const entry of tree.tree) {
    if (entry.type === 'blob') map.set(entry.path, entry.sha)
  }
  return map
}

function assertNoConflicts(paths: { path: string; sha?: string }[], currentEntries: Map<string, string>) {
  for (const { path, sha } of paths) {
    if (sha && currentEntries.get(path) !== sha) {
      throw new Error(`409 Conflict: "${path}" changed on GitHub since it was loaded. Reload and try again.`)
    }
  }
}

interface TreeEntryInput {
  path: string
  mode: '100644'
  type: 'blob'
  sha: string | null
}

// Builds one new tree + one new commit + one fast-forward ref update, so any
// number of files land as a single commit (and therefore a single Vercel
// deployment) instead of one commit per file. Retries once if the ref moved
// between reading HEAD and updating it (a genuine concurrent-edit race).
async function commitTreeEntries(entries: TreeEntryInput[], expectedShas: { path: string; sha?: string }[], message: string): Promise<void> {
  if (entries.length === 0) return

  for (let attempt = 0; attempt < 2; attempt++) {
    const { commitSha, treeSha } = await getHeadRef()
    const currentEntries = await getTreeEntries(treeSha)
    assertNoConflicts(expectedShas, currentEntries)

    const newTree = (await githubJson(`${API_BASE}/repos/${OWNER}/${REPO}/git/trees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ base_tree: treeSha, tree: entries }),
    })) as { sha: string }

    const newCommit = (await githubJson(`${API_BASE}/repos/${OWNER}/${REPO}/git/commits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, tree: newTree.sha, parents: [commitSha] }),
    })) as { sha: string }

    const updateRes = await fetch(`${API_BASE}/repos/${OWNER}/${REPO}/git/refs/heads/${BRANCH}`, {
      method: 'PATCH',
      headers: { ...authHeaders(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ sha: newCommit.sha }),
    })
    if (updateRes.ok) return
    if (attempt === 0 && (updateRes.status === 409 || updateRes.status === 422)) continue // branch moved — retry once against the new HEAD
    throw new Error(`GitHub updateRef failed: ${updateRes.status} ${await updateRes.text()}`)
  }
}

// Creates a blob per file in parallel, then a single tree/commit/ref-update —
// NOT one PUT per file like the old Contents-API loop, so saving a post with
// 5 locale files produces exactly one commit (and one deployment), not 5.
export async function commitFiles(files: CommitFileInput[], message: string): Promise<void> {
  if (files.length === 0) return

  const blobs = await Promise.all(
    files.map(async (file) => {
      const blob = (await githubJson(`${API_BASE}/repos/${OWNER}/${REPO}/git/blobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: file.content, encoding: 'utf-8' }),
      })) as { sha: string }
      return { path: file.path, sha: blob.sha }
    }),
  )

  const entries: TreeEntryInput[] = blobs.map((b) => ({ path: b.path, mode: '100644', type: 'blob', sha: b.sha }))
  await commitTreeEntries(entries, files, message)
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

// Same single-commit guarantee as commitFiles, for removals.
export async function deleteFiles(files: DeleteFileInput[], message: string): Promise<void> {
  if (files.length === 0) return
  const entries: TreeEntryInput[] = files.map((f) => ({ path: f.path, mode: '100644', type: 'blob', sha: null }))
  await commitTreeEntries(entries, files, message)
}
