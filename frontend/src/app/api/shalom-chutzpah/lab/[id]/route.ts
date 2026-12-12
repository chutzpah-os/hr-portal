import { makeDeleteHandler, makeUpdateHandler } from '@/lib/adminCrudRoute'
import { PRODUCTS_RESOURCE, validateProduct } from '@/lib/productsFile'

export const runtime = 'nodejs'

export const PUT = makeUpdateHandler(PRODUCTS_RESOURCE, validateProduct, 'product')
export const DELETE = makeDeleteHandler(PRODUCTS_RESOURCE, 'product')
