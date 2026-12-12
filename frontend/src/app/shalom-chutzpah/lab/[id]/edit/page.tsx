import { notFound } from 'next/navigation'
import { readLocalExportedArray } from '@/lib/tsDataArray'
import { PRODUCTS_RESOURCE } from '@/lib/productsFile'
import type { Product } from '@/data/solutions'
import ProductForm from '../../ProductForm'

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const products = readLocalExportedArray<Product>('src/data/solutions.ts', PRODUCTS_RESOURCE.exportName)
  const product = products.find((p) => p.id === id)
  if (!product) notFound()

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>Edit: {product.name}</h1>
      <ProductForm mode="edit" initialProduct={product} existingIds={products.map((p) => p.id)} />
    </div>
  )
}
