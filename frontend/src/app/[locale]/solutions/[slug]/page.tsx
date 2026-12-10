import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Image from 'next/image'
import { Link } from '@/navigation'
import { getTranslations } from 'next-intl/server'
import { PRODUCTS, getProduct, getLocalizedProduct } from '@/data/solutions'
import { buildAlternates } from '@/lib/metadata'

const BASE_URL = 'https://hanielrolemberg.com'

export async function generateStaticParams() {
  return PRODUCTS.filter((p) => p.active !== false).map((p) => ({ slug: p.id }))
}

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string; slug: string }> }
): Promise<Metadata> {
  const { locale, slug } = await params
  const rawProduct = getProduct(slug)
  if (!rawProduct || rawProduct.active === false) return {}
  const product = getLocalizedProduct(rawProduct, locale)

  const url = `${BASE_URL}/${locale}/solutions/${product.id}`
  return {
    title: `${product.name} — ${product.tagline}`,
    description: product.shortDescription,
    alternates: buildAlternates(locale, `/solutions/${product.id}`),
    openGraph: {
      title: `${product.name} — Haniel Rolemberg`,
      description: product.shortDescription,
      url,
      images: product.image ? [{ url: `${BASE_URL}${product.image}`, alt: product.name }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} — Haniel Rolemberg`,
      description: product.shortDescription,
    },
  }
}

export default async function ProductPage(
  { params }: { params: Promise<{ locale: string; slug: string }> }
) {
  const { locale, slug } = await params
  const rawProduct = getProduct(slug)
  if (!rawProduct || rawProduct.active === false) notFound()
  const product = getLocalizedProduct(rawProduct, locale)
  const t = await getTranslations('common')
  const tLaf = slug === 'hofshilab' ? await getTranslations('hofshilabLaf') : null

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: product.name,
    description: product.shortDescription,
    applicationCategory: product.tags.join(', '),
    url: `${BASE_URL}/solutions/${product.id}`,
    author: { '@type': 'Person', name: 'Haniel Rolemberg', url: BASE_URL },
    keywords: product.tags.join(', '),
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Lab', item: `${BASE_URL}/solutions` },
      { '@type': 'ListItem', position: 3, name: product.name, item: `${BASE_URL}/solutions/${product.id}` },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <main
        style={{
          minHeight: '100svh',
          backgroundColor: 'rgb(255,255,255)',
          paddingTop: '7rem',
          paddingBottom: '6rem',
        }}
      >
        {/* Dot-grid texture */}
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(10,10,15,0.04) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            zIndex: 0,
          }}
        />

        <div className="relative max-w-3xl mx-auto px-6 md:px-10" style={{ zIndex: 1 }}>
          {/* Breadcrumb */}
          <nav className="mb-10">
            <Link
              href="/solutions"
              className="text-xs uppercase tracking-widest transition-opacity hover:opacity-60"
              style={{ color: 'var(--white-40)' }}
            >
              {t('backLab')}
            </Link>
          </nav>

          {/* Header */}
          <div className="mb-10">
            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-5">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[0.55rem] uppercase tracking-widest px-2.5 py-0.5 rounded-full"
                  style={{
                    backgroundColor: 'rgba(212,119,90,0.08)',
                    color: 'var(--accent)',
                    border: '1px solid rgba(212,119,90,0.18)',
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1
              className="mb-3"
              style={{
                color: 'var(--white-100)',
                fontSize: 'clamp(2rem, 5vw, 3.2rem)',
                fontFamily: 'var(--font-syne)',
                fontWeight: 700,
                lineHeight: 1.05,
                letterSpacing: '-0.025em',
              }}
            >
              {product.name}
            </h1>

            <div className="flex items-center gap-4 flex-wrap">
              <p
                className="text-base italic"
                style={{ color: 'var(--white-50)' }}
              >
                &ldquo;{product.tagline}&rdquo;
              </p>
              {product.cta && (
                <a
                  href={product.cta.href}
                  target={product.cta.external ? '_blank' : undefined}
                  rel={product.cta.external ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest px-4 py-2 rounded-full transition-opacity duration-200 shrink-0"
                  style={{ backgroundColor: 'var(--accent)', color: 'rgb(255,255,255)', fontWeight: 600 }}
                >
                  {product.cta.label} →
                </a>
              )}
            </div>
          </div>

          {/* Cover image */}
          {product.image && (
            <div
              className="rounded-2xl overflow-hidden mb-10"
              style={{
                aspectRatio: '16/7',
                backgroundColor: 'rgba(10,10,15,0.03)',
                border: '1px solid rgba(10,10,15,0.07)',
                position: 'relative',
              }}
            >
              <Image
                src={product.image}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 768px) 100vw, 768px"
                className={product.imageFit === 'cover' ? 'object-cover' : 'object-contain'}
                style={product.imageFit !== 'cover' ? { padding: '1.5rem' } : undefined}
              />
            </div>
          )}

          {/* Full description */}
          <div className="mb-10">
            {product.fullDescription.split('\n\n').map((para, i) => (
              <p
                key={i}
                className="text-base leading-relaxed mb-5"
                style={{ color: 'var(--white-70)' }}
              >
                {para}
              </p>
            ))}
          </div>

          {/* Featured program — hofshilab only */}
          {tLaf && (
            <div
              className="rounded-2xl px-7 py-7 md:px-8 md:py-8 mb-10"
              style={{ backgroundColor: 'rgba(212,119,90,0.04)', border: '1px solid rgba(212,119,90,0.15)' }}
            >
              <p className="text-[0.55rem] uppercase tracking-widest mb-2" style={{ color: 'var(--accent)' }}>
                {tLaf('eyebrow')}
              </p>
              <h3
                className="font-bold mb-2"
                style={{ color: 'var(--white-100)', fontSize: '1.15rem', fontFamily: 'var(--font-syne)', letterSpacing: '-0.01em' }}
              >
                {tLaf('title')}
              </h3>
              <p className="text-sm leading-relaxed max-w-xl mb-5" style={{ color: 'var(--white-60)' }}>
                {tLaf('description')}
              </p>
              <Link
                href={`/solutions/${slug}/language-acquisition-formula`}
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest px-5 py-2.5 rounded-full transition-opacity duration-200 whitespace-nowrap"
                style={{ backgroundColor: 'var(--accent)', color: 'rgb(255,255,255)', fontWeight: 600 }}
              >
                {tLaf('cta')} →
              </Link>
            </div>
          )}

          {/* Modal photo */}
          {product.modalImage && (
            <div
              className={`rounded-2xl overflow-hidden mb-10 ${product.modalImageVariant === 'phone' ? 'max-w-[280px] mx-auto' : ''}`}
              style={{
                aspectRatio: product.modalImageVariant === 'phone' ? '9/16' : '16/9',
                position: 'relative',
                border: '1px solid rgba(10,10,15,0.07)',
              }}
            >
              <Image
                src={product.modalImage}
                alt={`${product.name} — photo`}
                fill
                sizes={product.modalImageVariant === 'phone' ? '280px' : '(max-width: 768px) 100vw, 768px'}
                className="object-cover object-top"
              />
            </div>
          )}

          {/* Metrics */}
          {product.metrics && product.metrics.length > 0 && (
            <div
              className="flex flex-wrap gap-8 rounded-2xl px-8 py-6 mb-10"
              style={{
                backgroundColor: 'rgba(10,10,15,0.02)',
                border: '1px solid rgba(10,10,15,0.07)',
              }}
            >
              {product.metrics.map(({ label, value }) => (
                <div key={label}>
                  <p
                    className="text-[0.55rem] uppercase tracking-widest mb-1"
                    style={{ color: 'var(--white-35)' }}
                  >
                    {label}
                  </p>
                  <p
                    className="text-sm font-semibold"
                    style={{ color: 'var(--white-90)' }}
                  >
                    {value}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Back */}
          <div
            className="pt-8"
            style={{ borderTop: '1px solid rgba(10,10,15,0.07)' }}
          >
            <Link
              href="/solutions"
              className="text-xs uppercase tracking-widest transition-opacity hover:opacity-60"
              style={{ color: 'var(--white-40)' }}
            >
              {t('backToLab')}
            </Link>
          </div>
        </div>
      </main>
    </>
  )
}
