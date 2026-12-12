import { makeCreateHandler } from '@/lib/adminCrudRoute'
import { PRODUCTS_RESOURCE, validateProduct } from '@/lib/productsFile'

export const runtime = 'nodejs'

export const POST = makeCreateHandler(PRODUCTS_RESOURCE, validateProduct, 'product')
