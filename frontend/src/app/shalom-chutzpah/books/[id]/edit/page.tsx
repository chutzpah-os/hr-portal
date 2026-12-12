import { notFound } from 'next/navigation'
import { readLocalExportedArray } from '@/lib/tsDataArray'
import { BOOKS_RESOURCE } from '@/lib/booksFile'
import type { Book } from '@/data/writing'
import BookForm from '../../BookForm'

export default async function EditBookPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const books = readLocalExportedArray<Book>('src/data/writing.ts', BOOKS_RESOURCE.exportName)
  const book = books.find((b) => b.id === id)
  if (!book) notFound()
  const existingTopics = Array.from(new Set(books.flatMap((b) => b.topics))).sort()

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>Edit: {book.title}</h1>
      <BookForm mode="edit" initialBook={book} existingIds={books.map((b) => b.id)} existingTopics={existingTopics} />
    </div>
  )
}
