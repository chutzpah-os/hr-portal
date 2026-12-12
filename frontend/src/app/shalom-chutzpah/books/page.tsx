import { readLocalExportedArray } from '@/lib/tsDataArray'
import { BOOKS_RESOURCE } from '@/lib/booksFile'
import type { Book } from '@/data/writing'
import ResourceList from '../ResourceList'

export default function BooksPage() {
  const books = readLocalExportedArray<Book>('src/data/writing.ts', BOOKS_RESOURCE.exportName)
  const rows = books.map((b) => ({ id: b.id, title: b.title, subtitle: `${b.language} · ${b.status}` }))

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>Writing</h1>
      <ResourceList rows={rows} basePath="/shalom-chutzpah/books" newLabel="New book" emptyLabel="No books yet." />
    </div>
  )
}
