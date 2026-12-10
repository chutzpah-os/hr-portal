import type { Metadata } from 'next'
import { Link } from '@/navigation'
import { getTranslations } from 'next-intl/server'
import { getProduct, getLocalizedProduct } from '@/data/solutions'
import { buildAlternates } from '@/lib/metadata'
import LafDownloadForm from '@/components/solutions/LafDownloadForm'

const BASE_URL = 'https://hanielrolemberg.com'
const PRODUCT_SLUG = 'hofshilab'

export async function generateMetadata(
  { params }: { params: Promise<{ locale: string }> }
): Promise<Metadata> {
  const { locale } = await params
  const rawProduct = getProduct(PRODUCT_SLUG)
  if (!rawProduct) return {}
  const product = getLocalizedProduct(rawProduct, locale)

  const url = `${BASE_URL}/${locale}/solutions/${PRODUCT_SLUG}/language-acquisition-formula`
  const title = `${product.name} — Language Acquisition Formula`
  return {
    title,
    description: product.shortDescription,
    alternates: buildAlternates(locale, `/solutions/${PRODUCT_SLUG}/language-acquisition-formula`),
    openGraph: {
      title: `${title} — Haniel Rolemberg`,
      description: product.shortDescription,
      url,
      images: product.image ? [{ url: `${BASE_URL}${product.image}`, alt: product.name }] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${title} — Haniel Rolemberg`,
      description: product.shortDescription,
    },
  }
}

export default async function LafDownloadPage(
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params
  const rawProduct = getProduct(PRODUCT_SLUG)
  if (!rawProduct) return null
  const product = getLocalizedProduct(rawProduct, locale)
  const t = await getTranslations('common')

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${product.name} — Language Acquisition Formula`,
    description: product.shortDescription,
    url: `${BASE_URL}/${locale}/solutions/${PRODUCT_SLUG}/language-acquisition-formula`,
    author: { '@type': 'Person', name: 'Haniel Rolemberg', url: BASE_URL },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Lab', item: `${BASE_URL}/solutions` },
      { '@type': 'ListItem', position: 3, name: product.name, item: `${BASE_URL}/solutions/${PRODUCT_SLUG}` },
      { '@type': 'ListItem', position: 4, name: 'Language Acquisition Formula', item: `${BASE_URL}/solutions/${PRODUCT_SLUG}/language-acquisition-formula` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <main
        style={{
          minHeight: '100svh',
          backgroundColor: 'rgb(255,255,255)',
          paddingTop: '7rem',
          paddingBottom: '6rem',
        }}
      >
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(10,10,15,0.04) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
            zIndex: 0,
          }}
        />

        <div className="relative max-w-5xl mx-auto px-6 md:px-10" style={{ zIndex: 1 }}>
          <nav className="mb-10">
            <Link
              href={`/solutions/${PRODUCT_SLUG}`}
              className="text-xs uppercase tracking-widest transition-opacity hover:opacity-60"
              style={{ color: 'var(--white-40)' }}
            >
              ← {product.name}
            </Link>
          </nav>

          <div className="mb-10 max-w-2xl">
            <div className="flex flex-wrap gap-2 mb-5">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-[0.55rem] uppercase tracking-widest px-2.5 py-0.5 rounded-full"
                  style={{ backgroundColor: 'rgba(212,119,90,0.08)', color: 'var(--accent)', border: '1px solid rgba(212,119,90,0.18)' }}
                >
                  {tag}
                </span>
              ))}
            </div>

            <h1
              className="mb-3"
              style={{
                color: 'var(--white-100)',
                fontSize: 'clamp(1.8rem, 4.5vw, 2.8rem)',
                fontFamily: 'var(--font-syne)',
                fontWeight: 700,
                lineHeight: 1.1,
                letterSpacing: '-0.025em',
              }}
            >
              Language Acquisition Formula
            </h1>
            <p className="text-base italic" style={{ color: 'var(--white-50)' }}>
              &ldquo;{product.tagline}&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-8 items-start">
            <LafDownloadForm />

            <div
              className="rounded-2xl overflow-hidden"
              style={{ border: '1px solid rgba(10,10,15,0.07)', aspectRatio: '600/760' }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG; next/image needs dangerouslyAllowSVG */}
              <img
                src={`/images/hofshilab-laf-banner-${locale}.svg`}
                alt="The Language Acquisition Formula — free booklet"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="mt-14 max-w-2xl">
            {product.fullDescription.split('\n\n').map((para, i) => (
              <p key={i} className="text-base leading-relaxed mb-5" style={{ color: 'var(--white-70)' }}>
                {para}
              </p>
            ))}
          </div>

          <div className="pt-8 mt-4" style={{ borderTop: '1px solid rgba(10,10,15,0.07)' }}>
            <Link
              href={`/solutions/${PRODUCT_SLUG}`}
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
