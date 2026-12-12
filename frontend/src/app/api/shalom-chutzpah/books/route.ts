import { makeCreateHandler } from '@/lib/adminCrudRoute'
import { BOOKS_RESOURCE, validateBook } from '@/lib/booksFile'

export const runtime = 'nodejs'

export const POST = makeCreateHandler(BOOKS_RESOURCE, validateBook, 'book')
