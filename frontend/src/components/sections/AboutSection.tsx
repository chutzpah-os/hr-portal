'use client'

import { motion } from 'framer-motion'
import Image from 'next/image'
import { useLocale, useTranslations } from 'next-intl'
import { ABOUT_CHAPTERS, type AboutChapter } from '@/data/about'

const fade = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.6, ease: 'easeOut', delay },
})

function getChapterLabel(chapter: AboutChapter, locale: string): string {
  if (locale === 'pt') return chapter.labelPt
  if (locale === 'es') return chapter.labelEs
  if (locale === 'fr') return chapter.labelFr
  if (locale === 'ca') return chapter.labelCa
  return chapter.label
}

function getChapterParagraphs(chapter: AboutChapter, locale: string): string[] {
  if (locale === 'pt') return chapter.paragraphsPt
  if (locale === 'es') return chapter.paragraphsEs
  if (locale === 'fr') return chapter.paragraphsFr
  if (locale === 'ca') return chapter.paragraphsCa
  return chapter.paragraphs
}

function getChapterClosing(chapter: AboutChapter, locale: string): string | undefined {
  if (locale === 'pt') return chapter.closingPt
  if (locale === 'es') return chapter.closingEs
  if (locale === 'fr') return chapter.closingFr
  if (locale === 'ca') return chapter.closingCa
  return chapter.closing
}

export default function AboutSection() {
  const locale = useLocale()
  const t = useTranslations('about')

  return (
    <section id="about">
      <div className="max-w-content mx-auto px-6 md:px-10 pt-10 pb-20">

        {/* Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <motion.p className="section-label mb-5" {...fade()}>
            {t('sectionLabel')}
          </motion.p>

          <motion.h1
            className="font-bold leading-tight mb-3"
            style={{
              color: 'var(--white-100)',
              fontSize: 'clamp(2rem, 5vw, 3rem)',
              letterSpacing: '-0.03em',
              fontFamily: 'var(--font-syne)',
            }}
            {...fade(0.05)}
          >
            Haniel Rolemberg
          </motion.h1>

          <motion.p
            className="text-xs uppercase tracking-widest"
            style={{ color: 'var(--accent)' }}
            {...fade(0.1)}
          >
            {t('tagline')}
          </motion.p>
        </div>

        {/* Chapters */}
        <div className="max-w-2xl mx-auto">
          {ABOUT_CHAPTERS.map((chapter, ci) => {
            const closing = getChapterClosing(chapter, locale)
            return (
              <motion.div
                key={chapter.id}
                className="mb-14"
                {...fade(ci * 0.05)}
              >
                {/* Chapter label */}
                <div className="flex items-center gap-4 mb-6">
                  <span
                    className="text-[0.6rem] uppercase tracking-[0.22em] font-medium"
                    style={{ color: 'var(--accent)' }}
                  >
                    {getChapterLabel(chapter, locale)}
                  </span>
                  <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(10,10,15,0.07)' }} />
                </div>

                {/* Chapter image */}
                {chapter.image && (
                  <div className="relative w-full mb-6 rounded-lg overflow-hidden" style={{ aspectRatio: '16 / 9' }}>
                    <Image
                      src={chapter.image}
                      alt={getChapterLabel(chapter, locale)}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 672px"
                    />
                  </div>
                )}

                {/* Paragraphs */}
                <div className="space-y-5">
                  {getChapterParagraphs(chapter, locale).map((p, pi) => (
                    <p
                      key={pi}
                      className="text-base leading-relaxed"
                      style={{ color: 'var(--white-65)' }}
                    >
                      {p}
                    </p>
                  ))}
                </div>

                {/* Closing quote */}
                {closing && (
                  <blockquote
                    className="mt-10 pl-5 text-lg font-medium leading-snug"
                    style={{
                      borderLeft: '2px solid var(--accent)',
                      color: 'var(--white-85)',
                      fontFamily: 'var(--font-syne)',
                      letterSpacing: '-0.01em',
                    }}
                  >
                    &ldquo;{closing}&rdquo;
                  </blockquote>
                )}
              </motion.div>
            )
          })}
        </div>

      </div>
    </section>
  )
}
