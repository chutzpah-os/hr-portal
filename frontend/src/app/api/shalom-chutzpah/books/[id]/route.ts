import { makeDeleteHandler, makeUpdateHandler } from '@/lib/adminCrudRoute'
import { BOOKS_RESOURCE, validateBook } from '@/lib/booksFile'

export const runtime = 'nodejs'

export const PUT = makeUpdateHandler(BOOKS_RESOURCE, validateBook, 'book')
export const DELETE = makeDeleteHandler(BOOKS_RESOURCE, 'book')
