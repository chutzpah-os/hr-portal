import { readLocalExportedArray } from '@/lib/tsDataArray'
import { PRODUCTS_RESOURCE } from '@/lib/productsFile'
import type { Product } from '@/data/solutions'
import ResourceList from '../ResourceList'

export default function LabPage() {
  const products = readLocalExportedArray<Product>('src/data/solutions.ts', PRODUCTS_RESOURCE.exportName)
  const rows = products.map((p) => ({
    id: p.id,
    title: p.name,
    subtitle: `${p.status}${p.active === false ? ' · hidden' : ''}`,
  }))

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>Lab</h1>
      <ResourceList rows={rows} basePath="/shalom-chutzpah/lab" newLabel="New product" emptyLabel="No products yet." />
    </div>
  )
}
