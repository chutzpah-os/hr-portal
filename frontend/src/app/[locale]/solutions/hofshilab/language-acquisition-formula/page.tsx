import type { Metadata } from 'next'
import Image from 'next/image'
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
  const tDownload = await getTranslations({ locale, namespace: 'lafDownload' })

  const url = `${BASE_URL}/${locale}/solutions/${PRODUCT_SLUG}/language-acquisition-formula`
  const title = `${product.name} — ${tDownload('pageTitle')}`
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
  const tDownload = await getTranslations('lafDownload')

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${product.name} — ${tDownload('pageTitle')}`,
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
      { '@type': 'ListItem', position: 4, name: tDownload('pageTitle'), item: `${BASE_URL}/solutions/${PRODUCT_SLUG}/language-acquisition-formula` },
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
              {tDownload('pageTitle')}
            </h1>
            <p className="text-base leading-relaxed" style={{ color: 'var(--white-50)' }}>
              {tDownload('pageSubtitle')}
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
                alt={`${tDownload('pageTitle')} — ${tDownload('eyebrow')}`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="mt-14 max-w-2xl">
            {(product.lafDescription ?? product.fullDescription).split('\n\n').map((para, i) => (
              <p key={i} className="text-base leading-relaxed mb-5" style={{ color: 'var(--white-70)' }}>
                {para}
              </p>
            ))}
          </div>

          {/* In-development SaaS teaser */}
          <div
            className="rounded-2xl px-7 py-7 md:px-8 md:py-8 mb-14"
            style={{ backgroundColor: 'rgba(10,10,15,0.02)', border: '1px solid rgba(10,10,15,0.07)' }}
          >
            <div className="grid grid-cols-1 md:grid-cols-[1.3fr_0.7fr] gap-8 items-center">
              <div>
                <p className="text-[0.55rem] uppercase tracking-widest mb-2" style={{ color: 'var(--accent)' }}>
                  {tDownload('inProgressEyebrow')}
                </p>
                <h3
                  className="font-bold mb-2"
                  style={{ color: 'var(--white-100)', fontSize: '1.15rem', fontFamily: 'var(--font-syne)', letterSpacing: '-0.01em' }}
                >
                  {tDownload('inProgressTitle')}
                </h3>
                <p className="text-sm leading-relaxed max-w-xl" style={{ color: 'var(--white-60)' }}>
                  {tDownload('inProgressBody')}
                </p>
              </div>

              <div>
                <div
                  className="rounded-xl overflow-hidden mx-auto md:mx-0"
                  style={{
                    aspectRatio: '9/16',
                    position: 'relative',
                    maxWidth: '200px',
                    border: '1px solid rgba(10,10,15,0.1)',
                    boxShadow: '0 12px 28px rgba(10,10,15,0.08)',
                  }}
                >
                  <Image
                    src="/images/hofshilab-laf-acquisition-mobile.png"
                    alt={tDownload('inProgressCaption')}
                    fill
                    sizes="200px"
                    className="object-cover object-top"
                  />
                </div>
                <p
                  className="text-[0.7rem] leading-snug mt-3 text-center md:text-left max-w-[200px] mx-auto md:mx-0"
                  style={{ color: 'var(--white-40)' }}
                >
                  {tDownload('inProgressCaption')}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-10">
            <p className="text-[0.55rem] uppercase tracking-widest mb-3" style={{ color: 'var(--white-35)' }}>
              {tDownload('moreTitle')}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/writing"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest px-4 py-2 rounded-full transition-all duration-200"
                style={{ border: '1px solid var(--accent)', color: 'var(--accent)' }}
              >
                {tDownload('booksLink')} →
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest px-4 py-2 rounded-full transition-all duration-200"
                style={{ border: '1px solid var(--accent)', color: 'var(--accent)' }}
              >
                {tDownload('mentorshipLink')} →
              </Link>
            </div>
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
