import { getAllPosts, getPostBySlug, getPostLangs, formatDate } from '@/lib/blog'
import { notFound } from 'next/navigation'
import { Link } from '@/navigation'
import type { Metadata } from 'next'
import Image from 'next/image'
import { getTranslations } from 'next-intl/server'
import MarkdownRenderer from '@/components/ui/MarkdownRenderer'
import { extractYoutubeId } from '@/lib/youtube'
import { extractInstagramEmbedUrl } from '@/lib/instagram'

interface HowToStep {
  name: string
  text: string
}

interface HowToData {
  name: string
  description: string
  totalTime?: string
  step: { '@type': 'HowToStep'; position: number; name: string; text: string }[]
}

function howTo(name: string, description: string, steps: HowToStep[], totalTime?: string): HowToData {
  return {
    name,
    description,
    ...(totalTime ? { totalTime } : {}),
    step: steps.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.name, text: s.text })),
  }
}

const HOWTO_SCHEMAS: Record<string, HowToData> = {
  'the-language-acquisition-formula': howTo(
    'How to acquire a language with the Language Acquisition Formula',
    'A 12-week, 7-stage method to acquire a new language, built on Acquisition = M + SR + CI + AO (Memorization, Spaced Repetition, Comprehensible Input, Active Output).',
    [
      { name: 'Planning', text: 'Write your why, your goal as an action, your fixed daily time slot, and record Video Zero.' },
      { name: 'Alphabet & sounds', text: 'Listen to and repeat each sound out loud, write each letter by hand, and build associations before learning any vocabulary.' },
      { name: 'Vocabulary', text: 'Memorize the ~200 most-used words in the language, each tied to a personal, vivid image instead of a flat translation.' },
      { name: 'Listening & reading', text: 'Work through seven short stories built from those words, listening to and reading each one until you can follow it with the audio without stopping.' },
      { name: 'Creating need', text: 'Use active listening and the Mirror Method to turn your own daily life into real, repeated practice.' },
      { name: 'Losing the fear', text: 'Practice Solo Immersion, then have a real, unscripted conversation with a real person.' },
      { name: 'Autonomy', text: 'Continue in four-week cycles — working through plateaus, fine-tuning grammar, and keeping the language in your routine.' },
    ],
    'P12W'
  ),
  'the-12-week-roadmap-to-fluency': howTo(
    'The 12-week roadmap of the Language Acquisition Formula',
    'Week-by-week breakdown of the 7 stages used to acquire a language in 12 weeks: Planning, Alphabet & sounds, Vocabulary, Listening & reading, Creating need, Losing the fear, and Autonomy.',
    [
      { name: 'Planning (Day 1)', text: 'Write your why, your goal as an action, your fixed daily time slot, and record Video Zero.' },
      { name: 'Alphabet & sounds (Week 1)', text: 'Listen to and repeat each sound out loud, write each letter by hand, and build associations before learning any vocabulary.' },
      { name: 'Vocabulary (Weeks 1–2)', text: 'Memorize the ~200 most-used words in the language, each tied to a personal, vivid image instead of a flat translation.' },
      { name: 'Listening & reading (Week 2)', text: 'Work through seven short stories built from those words, until you can follow each one with the audio without stopping.' },
      { name: 'Creating need (Weeks 3–8)', text: 'Use active listening and the Mirror Method to turn your own daily life into real, repeated practice.' },
      { name: 'Losing the fear (Weeks 9–12)', text: 'Practice Solo Immersion, then have a real, unscripted conversation with a real person.' },
      { name: 'Autonomy (Ongoing)', text: 'Continue in four-week cycles — working through plateaus, fine-tuning grammar, and keeping the language in your routine.' },
    ],
    'P12W'
  ),
  'why-the-order-of-the-stages-matters': howTo(
    'The correct order of the Language Acquisition Formula’s 6 stages',
    'Why each stage of the Language Acquisition Formula has to happen before the next — skipping ahead (e.g. conversation before vocabulary, or grammar before real usage) undermines the stages that follow.',
    [
      { name: 'Alphabet & sounds', text: 'Comes first so no word gets memorized later with the wrong pronunciation.' },
      { name: 'Vocabulary', text: 'The ~200 most-used words give you material to actually practice with in the next stage.' },
      { name: 'Listening & reading', text: 'Needs the vocabulary from stage 2 already in place to be comprehensible rather than noise.' },
      { name: 'Creating need', text: 'Builds on stories and vocabulary already acquired, turning them into real, personal use.' },
      { name: 'Losing the fear', text: 'Only works once there is already something to say — speaking before this stage leads to a one-word freeze.' },
      { name: 'Autonomy', text: 'Grammar as fine-tuning only makes sense once you are already producing real mistakes to correct.' },
    ]
  ),
  'm-sr-ci-ao-explained': howTo(
    'How the M + SR + CI + AO formula works',
    'The four components of the Language Acquisition Formula and the foundation underneath them: Planning, Memorization, Spaced Repetition, Comprehensible Input, and Active Output.',
    [
      { name: 'Planning (the foundation)', text: 'A weekly plan/do/check/adjust cycle and a Video Zero recording, so progress becomes visible against a real starting point.' },
      { name: 'M — Memorization', text: 'Learn the ~200 most-used words in the language, each tied to a vivid personal image instead of a flat translation.' },
      { name: 'SR — Spaced Repetition', text: 'Review each word right before you would forget it, with the gap growing every time you get it right.' },
      { name: 'CI — Comprehensible Input', text: 'Listen to and read short stories built from those same words until you understand every line, before touching native-speaker material.' },
      { name: 'AO — Active Output', text: 'Speak what you have absorbed, starting with the Mirror Method, then alone out loud, then with a real person.' },
    ]
  ),
  'the-mirror-method-explained': howTo(
    'How the Mirror Method works',
    'A notebook-based technique from the Language Acquisition Formula that turns real moments in your day into practiced sentences in the language you are acquiring.',
    [
      { name: 'Wait for the situation', text: 'Notice when your day actually calls for a sentence — needing to say you will be late, or need something.' },
      { name: 'Try to build it in your head', text: 'Attempt the sentence with the words you already know, even if it comes out incomplete.' },
      { name: 'Translate it if you cannot', text: 'Look up the sentence and write it in your notebook, native language on one side, new language on the other.' },
      { name: 'Say the sentence', text: 'Say it out loud, or in your head, inside the real situation it came from.' },
      { name: 'Repeat it when the situation returns', text: 'Try to recall the sentence from memory before checking the translation again.' },
      { name: 'Reuse the structure', text: 'Swap one word in a sentence you already have to produce a new one for free.' },
    ]
  ),
}

export async function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }))
}

const BASE_URL = 'https://hanielrolemberg.com'

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }): Promise<Metadata> {
  const { slug, locale } = await params
  const post = getPostBySlug(slug, locale)
  if (!post) return {}

  // Canonical points to the locale that actually has the file; fallback posts point to EN
  const canonicalLocale = post.lang === locale ? locale : 'en'
  const url = `${BASE_URL}/${canonicalLocale}/blog/${slug}`

  // hreflang alternates only for locales that have the post file
  const postLangs = getPostLangs(slug)
  const languages: Record<string, string> = Object.fromEntries(
    postLangs.map((l) => [l, `${BASE_URL}/${l}/blog/${slug}`])
  )
  if (postLangs.includes('en')) languages['x-default'] = `${BASE_URL}/en/blog/${slug}`

  return {
    title: post.title,
    description: post.excerpt,
    keywords: post.tags,
    alternates: { canonical: url, languages },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      url,
      type: 'article',
      publishedTime: post.date,
      modifiedTime: post.date,
      authors: ['Haniel Rolemberg'],
      tags: post.tags,
      images: [
        {
          url: post.cover ? `${BASE_URL}${post.cover}` : `${BASE_URL}/images/Haniel-Rolemberg.jpeg`,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: [post.cover ? `${BASE_URL}${post.cover}` : `${BASE_URL}/images/Haniel-Rolemberg.jpeg`],
    },
  }
}

export default async function PostPage({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug, locale } = await params
  const post = getPostBySlug(slug, locale)
  if (!post) notFound()
  const t = await getTranslations('blog')

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    keywords: post.tags.join(', '),
    articleSection: post.category === 'technical' ? 'Technology' : 'Personal',
    inLanguage: 'en-US',
    datePublished: post.date,
    dateModified: post.date,
    url: `${BASE_URL}/blog/${slug}`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${BASE_URL}/blog/${slug}` },
    author: {
      '@type': 'Person',
      name: 'Haniel Rolemberg',
      url: BASE_URL,
      sameAs: [
        'https://www.linkedin.com/in/hanielrolemberg/',
        'https://github.com/hanielrolemberg',
      ],
    },
    image: `${BASE_URL}/images/Haniel-Rolemberg.jpeg`,
    publisher: {
      '@type': 'Person',
      name: 'Haniel Rolemberg',
      url: BASE_URL,
      sameAs: ['https://www.linkedin.com/in/hanielrolemberg/'],
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BASE_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: post.title, item: `${BASE_URL}/blog/${slug}` },
    ],
  }

  const faqSchema = post.faqs.length > 0 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faqs.map(({ question, answer }) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  } : null

  // HowTo schema for the Language Acquisition Formula cluster's process-shaped
  // posts — these describe a literal sequence of steps, which is exactly what
  // HowTo targets for "how to acquire/learn a language" style queries. Kept
  // in English across locales (schema metadata, not visible page content) —
  // a reasonable simplification given the small number of pages involved.
  const howToData = HOWTO_SCHEMAS[slug]
  const howToSchema = howToData ? { '@context': 'https://schema.org', '@type': 'HowTo', ...howToData } : null

  return (
    <main style={{ paddingTop: '5.5rem', minHeight: '80svh' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      {howToSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />}
      <div style={{ maxWidth: '680px', margin: '0 auto', padding: '3rem 1.5rem 6rem' }}>

        {/* Back link */}
        <Link
          href="/blog"
          className="text-[0.65rem] uppercase tracking-widest transition-opacity duration-200 hover:opacity-60 inline-block mb-10"
          style={{ color: 'var(--white-40)' }}
        >
          {t('backAllPosts')}
        </Link>

        {post.cover && (
          <div className="relative w-full mb-8 rounded overflow-hidden" style={{ aspectRatio: '16 / 9', background: 'var(--white-5)' }}>
            <Image src={post.cover} alt={post.title} fill sizes="(max-width: 768px) 100vw, 768px" style={{ objectFit: 'cover' }} priority />
          </div>
        )}

        {/* Header */}
        <h1
          className="font-bold mb-3"
          style={{
            color: 'var(--white-100)',
            fontSize: 'clamp(1.6rem, 4vw, 2.2rem)',
            letterSpacing: '-0.03em',
            fontFamily: 'var(--font-syne)',
            lineHeight: 1.2,
          }}
        >
          {post.title}
        </h1>
        <p
          className="text-xs uppercase tracking-widest mb-10"
          style={{ color: 'var(--white-35)' }}
        >
          {formatDate(post.date, locale)}
        </p>

        {/* Divider */}
        <div style={{ borderTop: '1px solid rgba(10,10,15,0.08)', marginBottom: '2.5rem' }} />

        {/* Body */}
        <MarkdownRenderer content={post.content} className="prose-blog" />

        {/* Recommended videos */}
        {((post.youtubeUrls && post.youtubeUrls.length > 0) || (post.instagramUrls && post.instagramUrls.length > 0)) && (
          <div style={{ marginTop: '3rem' }}>
            <h2
              className="font-bold mb-5"
              style={{
                color: 'var(--white-100)',
                fontSize: 'clamp(1.1rem, 2.5vw, 1.4rem)',
                letterSpacing: '-0.02em',
                fontFamily: 'var(--font-syne)',
              }}
            >
              {t('recommendedVideos')}
            </h2>

            {post.youtubeUrls && post.youtubeUrls.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem', marginBottom: post.instagramUrls && post.instagramUrls.length > 0 ? '1.5rem' : 0 }}>
                {post.youtubeUrls
                  .map((video) => ({ id: extractYoutubeId(video.url), title: video.title }))
                  .filter((v): v is { id: string; title: string | undefined } => !!v.id)
                  .slice(0, 6)
                  .map(({ id, title }) => (
                    <div key={id}>
                      <div className="relative w-full rounded overflow-hidden" style={{ aspectRatio: '16 / 9', background: 'var(--white-5)' }}>
                        <iframe
                          src={`https://www.youtube.com/embed/${id}`}
                          title={title || 'YouTube video player'}
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                          allowFullScreen
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                        />
                      </div>
                      {title && (
                        <p className="text-sm mt-2" style={{ color: 'var(--white-55)' }}>
                          {title}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}

            {post.instagramUrls && post.instagramUrls.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.25rem' }}>
                {post.instagramUrls
                  .map((video) => ({ src: extractInstagramEmbedUrl(video.url), title: video.title }))
                  .filter((v): v is { src: string; title: string | undefined } => !!v.src)
                  .slice(0, 6)
                  .map(({ src, title }) => (
                    <div key={src}>
                      <div className="relative w-full rounded overflow-hidden mx-auto" style={{ aspectRatio: '9 / 16', background: 'var(--white-5)', maxWidth: 320 }}>
                        <iframe
                          src={src}
                          title={title || 'Instagram video player'}
                          loading="lazy"
                          allowFullScreen
                          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 'none' }}
                        />
                      </div>
                      {title && (
                        <p className="text-sm mt-2 text-center" style={{ color: 'var(--white-55)' }}>
                          {title}
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  )
}
