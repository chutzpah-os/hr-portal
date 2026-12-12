import { readLocalExportedArray } from '@/lib/tsDataArray'
import { BOOKS_RESOURCE } from '@/lib/booksFile'
import type { Book } from '@/data/writing'
import BookForm from '../BookForm'

export default function NewBookPage() {
  const books = readLocalExportedArray<Book>('src/data/writing.ts', BOOKS_RESOURCE.exportName)
  const existingTopics = Array.from(new Set(books.flatMap((b) => b.topics))).sort()
  return <BookForm mode="new" existingIds={books.map((b) => b.id)} existingTopics={existingTopics} />
}
