import { readLocalExportedArray } from '@/lib/tsDataArray'
import { BOOKS_RESOURCE } from '@/lib/booksFile'
import type { Book } from '@/data/writing'
import BookForm from '../BookForm'

export default function NewBookPage() {
  const books = readLocalExportedArray<Book>('src/data/writing.ts', BOOKS_RESOURCE.exportName)
  return <BookForm mode="new" existingIds={books.map((b) => b.id)} />
}
