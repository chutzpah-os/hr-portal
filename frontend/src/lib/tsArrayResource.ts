// Generic create/update/delete for an id-keyed array living inside a .ts
// data file (writing.ts BOOKS, solutions.ts PRODUCTS, challenges.ts
// CHALLENGES, about.ts ABOUT_CHAPTERS, home.ts HOME_VIDEOS). Shared by every
// admin module built on this pattern so each one only needs a resource
// descriptor + a validator, not its own GitHub plumbing. Node runtime only.

import { getFile, commitFiles } from './github'
import { readExportedArray, replaceExportedArray } from './tsDataArray'

export interface WithId {
  id: string
}

export interface ArrayResource {
  /** Path as seen by the GitHub Contents API, e.g. 'frontend/src/data/writing.ts'. */
  repoPath: string
  /** Exported array identifier in that file, e.g. 'BOOKS'. */
  exportName: string
}

export class ResourceConflictError extends Error {}
export class ResourceNotFoundError extends Error {}

async function loadCurrent<T extends WithId>(resource: ArrayResource) {
  const file = await getFile(resource.repoPath)
  if (!file) throw new Error(`File not found in repo: ${resource.repoPath}`)
  return { file, items: readExportedArray<T>(file.content, resource.exportName) }
}

export async function createResourceItem<T extends WithId>(
  resource: ArrayResource,
  item: T,
  message: string,
): Promise<void> {
  const { file, items } = await loadCurrent<T>(resource)
  if (items.some((i) => i.id === item.id)) {
    throw new ResourceConflictError(`An item with id "${item.id}" already exists.`)
  }
  const next = [...items, item]
  const content = replaceExportedArray(file.content, resource.exportName, next)
  await commitFiles([{ path: resource.repoPath, content, sha: file.sha }], message)
}

export async function updateResourceItem<T extends WithId>(
  resource: ArrayResource,
  id: string,
  newItem: T,
  message: string,
): Promise<void> {
  const { file, items } = await loadCurrent<T>(resource)
  const index = items.findIndex((i) => i.id === id)
  if (index === -1) throw new ResourceNotFoundError(`No item with id "${id}".`)
  if (newItem.id !== id && items.some((i) => i.id === newItem.id)) {
    throw new ResourceConflictError(`An item with id "${newItem.id}" already exists.`)
  }
  const next = [...items]
  next[index] = newItem
  const content = replaceExportedArray(file.content, resource.exportName, next)
  await commitFiles([{ path: resource.repoPath, content, sha: file.sha }], message)
}

export async function deleteResourceItem(resource: ArrayResource, id: string, message: string): Promise<void> {
  const { file, items } = await loadCurrent<WithId>(resource)
  if (!items.some((i) => i.id === id)) throw new ResourceNotFoundError(`No item with id "${id}".`)
  const next = items.filter((i) => i.id !== id)
  const content = replaceExportedArray(file.content, resource.exportName, next)
  await commitFiles([{ path: resource.repoPath, content, sha: file.sha }], message)
}
