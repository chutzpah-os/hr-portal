import { readLocalExportedArray } from '@/lib/tsDataArray'
import { PRODUCTS_RESOURCE } from '@/lib/productsFile'
import type { Product } from '@/data/solutions'
import ProductForm from '../ProductForm'

export default function NewProductPage() {
  const products = readLocalExportedArray<Product>('src/data/solutions.ts', PRODUCTS_RESOURCE.exportName)
  return <ProductForm mode="new" existingIds={products.map((p) => p.id)} />
}
