'use client'

import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Image from 'next/image'
import { AnimatePresence, motion } from 'framer-motion'
import { LP_QUESTIONS, getLocalizedQuestion } from '@/data/lpQuestions'
import { getUiStrings, resolveLocale, type LocaleKey } from '@/i18n/uiStrings'
import LanguagePicker, { LOCALES } from '@/components/ui/LanguagePicker'
import QuestionCard from './QuestionCard'
import ProgressBar from './ProgressBar'

const DEFAULT_RETURN_URL = 'https://hanielrolemberg.com'

type Answers = Record<string, string>

const slideVariants = {
  enter: (dir: number) => ({ opacity: 0, x: 24 * dir }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: -24 * dir }),
}

// Only used when the visitor arrives with no ?locale= (i.e. not coming from
// a hanielrolemberg.com page with a locale already chosen) — falls back to
// the browser/OS language setting as a proxy for "the visitor's region."
function detectBrowserLocale(): LocaleKey {
  if (typeof navigator === 'undefined') return 'en'
  const candidates = navigator.languages && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language]
  for (const lang of candidates) {
    const base = lang?.split('-')[0]?.toLowerCase()
    if (base === 'pt' || base === 'es' || base === 'fr' || base === 'ca' || base === 'en') {
      return base
    }
  }
  return 'en'
}

// Two large, slow-drifting blurred color fields behind the content — a hint
// of depth and motion without ever competing for attention with the form.
function AmbientBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden style={{ zIndex: 0 }}>
      <motion.div
        className="absolute rounded-full"
        style={{
          width: '46rem',
          height: '46rem',
          top: '-18rem',
          right: '-14rem',
          background: 'radial-gradient(circle, rgba(212,119,90,0.14) 0%, rgba(212,119,90,0) 70%)',
          filter: 'blur(10px)',
        }}
        animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute rounded-full"
        style={{
          width: '40rem',
          height: '40rem',
          bottom: '-16rem',
          left: '-12rem',
          background: 'radial-gradient(circle, rgba(10,10,15,0.05) 0%, rgba(10,10,15,0) 70%)',
          filter: 'blur(10px)',
        }}
        animate={{ x: [0, -24, 0], y: [0, -16, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

function SuccessCheck() {
  return (
    <motion.div
      className="mb-6 flex items-center justify-center rounded-full mx-auto"
      style={{ width: '56px', height: '56px', backgroundColor: 'var(--accent-dim)' }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <motion.svg width="24" height="24" viewBox="0 0 24 24" fill="none">
        <motion.path
          d="M5 13l4 4L19 7"
          stroke="var(--accent)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.4, delay: 0.25, ease: 'easeOut' }}
        />
      </motion.svg>
    </motion.div>
  )
}

function FlowInner() {
  const searchParams = useSearchParams()
  const leadEmail = searchParams.get('lead')
  const leadName = searchParams.get('name')
  const returnUrl = searchParams.get('return') || DEFAULT_RETURN_URL

  // Locale comes from the site (?locale=) when the visitor clicked "Book a
  // call" somewhere on hanielrolemberg.com. Otherwise, guess from the
  // browser's language. Either way, the picker below lets them override it.
  // Browser-language detection only runs after mount (not in the initial
  // render) so the client's first render matches the server-rendered HTML —
  // running it eagerly caused a hydration mismatch whenever the visitor's
  // browser language differed from the 'en' SSR default.
  const localeFromUrl = searchParams.get('locale')
  const [locale, setLocale] = useState<LocaleKey>(() =>
    localeFromUrl ? resolveLocale(localeFromUrl) : 'en',
  )

  useEffect(() => {
    if (!localeFromUrl) setLocale(detectBrowserLocale())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keeps the visible URL in sync with the picker — plain History API, not
  // the Next.js router: /lp isn't a navigable route on its own in production
  // (middleware redirects it away outside the lp. subdomain rewrite), so a
  // client-side router navigation here would get bounced. Always ends up as
  // a clean /fr-style path — the middleware derives the locale straight from
  // that segment, so there's no need for a redundant ?locale= alongside it.
  function handleLocaleSwitch(l: string) {
    const resolved = resolveLocale(l)
    setLocale(resolved)
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href)
      const segments = url.pathname.split('/').filter(Boolean)
      const localeCodes: string[] = LOCALES.map((loc) => loc.code)
      if (segments.length > 0 && localeCodes.includes(segments[0].toLowerCase())) {
        segments[0] = resolved
      } else {
        segments.unshift(resolved)
      }
      url.pathname = `/${segments.join('/')}`
      url.searchParams.delete('locale')
      window.history.replaceState(null, '', url)
    }
  }

  const fullUi = getUiStrings(locale)
  const ui = fullUi.lp

  // step 0 = intro screen, 1..N = questions, N+1 = thank-you/redirecting
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [redirecting, setRedirecting] = useState(false)
  const directionRef = useRef<1 | -1>(1)

  // Re-filtered on every answer change — a branch question only shows up
  // once its parent "reason" choice is picked, and disappears again if the
  // visitor goes back and changes their mind.
  const questions = useMemo(
    () => LP_QUESTIONS
      .filter((q) => q.active !== false)
      .filter((q) => !q.showIf || q.showIf(answers))
      .map((q) => getLocalizedQuestion(q, locale)),
    [locale, answers],
  )

  const questionIndex = step - 1
  const isOnQuestion = step >= 1 && step <= questions.length
  const current = isOnQuestion ? questions[questionIndex] : null
  const isLastQuestion = questionIndex === questions.length - 1

  async function submitAnswers() {
    try {
      await fetch('/api/lp-responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(leadEmail ? { leadEmail } : {}),
          locale,
          answers: Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer })),
        }),
      })
    } catch {
      // Lead is already captured from the modal step — don't block the redirect on a network hiccup here.
    }
  }

  async function handleNext() {
    directionRef.current = 1
    if (!isLastQuestion) {
      setStep((s) => s + 1)
      return
    }
    setStep(questions.length + 1)
    await submitAnswers()
    setTimeout(() => {
      setRedirecting(true)
      setTimeout(() => {
        window.location.href = returnUrl
      }, 1200)
    }, 1400)
  }

  function handleBack() {
    directionRef.current = -1
    setStep((s) => Math.max(0, s - 1))
  }

  const stats = [
    { value: '6+', label: fullUi.statsYears },
    { value: fullUi.statsResearchValue, label: fullUi.statsResearch },
    { value: '15+', label: fullUi.statsProjects },
  ]

  return (
    <div className="relative min-h-screen flex items-center justify-center px-6 py-16 overflow-hidden" style={{ backgroundColor: 'rgb(255,255,255)' }}>
      <AmbientBackground />
      <div className="fixed top-5 right-5" style={{ zIndex: 10 }}>
        <LanguagePicker locale={locale} onSwitch={handleLocaleSwitch} />
      </div>
      <div className="relative w-full max-w-xl" style={{ zIndex: 1 }}>
        {step === 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }}>
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: 'easeOut' }}
              className="mb-5 rounded-full overflow-hidden"
              style={{ width: '140px', height: '140px', border: '1px solid rgba(10,10,15,0.1)' }}
            >
              <Image src="/images/haniel-lp-avatar.jpg" alt="" width={140} height={140} className="object-cover w-full h-full" />
            </motion.div>
            <h1
              className="mb-4 font-bold leading-tight"
              style={{ color: 'var(--white-100)', fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', letterSpacing: '-0.02em', fontFamily: 'var(--font-syne)' }}
            >
              {ui.introTitle(leadName ?? '')}
            </h1>
            <p className="text-base leading-relaxed mb-8" style={{ color: 'var(--white-65)' }}>
              {ui.introBody}
            </p>

            <motion.div
              className="flex flex-wrap items-center gap-x-6 gap-y-3 mb-9 pb-8"
              style={{ borderBottom: '1px solid rgba(10,10,15,0.08)' }}
              initial="hidden"
              animate="visible"
              variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.2 } } }}
            >
              {stats.map((stat) => (
                <motion.div
                  key={stat.label}
                  className="flex items-baseline gap-2"
                  variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } }}
                >
                  <span className="font-bold" style={{ color: 'var(--accent)', fontSize: '1.15rem', fontFamily: 'var(--font-syne)' }}>
                    {stat.value}
                  </span>
                  <span className="text-xs uppercase tracking-widest" style={{ color: 'var(--white-45)' }}>
                    {stat.label}
                  </span>
                </motion.div>
              ))}
            </motion.div>

            <div className="flex items-center gap-4">
              <motion.button
                type="button"
                onClick={() => setStep(1)}
                whileHover={{ opacity: 0.85 }}
                whileTap={{ scale: 0.96 }}
                className="text-xs uppercase tracking-widest px-6 py-3 rounded-full"
                style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
              >
                {ui.introCta}
              </motion.button>
              <span className="text-xs" style={{ color: 'var(--white-35)' }}>
                {ui.introTimeEstimate}
              </span>
            </div>
          </motion.div>
        )}

        {isOnQuestion && current && (
          <>
            <ProgressBar current={questionIndex} total={questions.length} label={ui.questionCounter(questionIndex + 1, questions.length)} />
            <AnimatePresence mode="wait" custom={directionRef.current}>
              <motion.div
                key={current.id}
                custom={directionRef.current}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                <QuestionCard
                  question={current}
                  value={answers[current.id] ?? ''}
                  onChange={(v) => setAnswers((a) => ({ ...a, [current.id]: v }))}
                  onNext={handleNext}
                  onBack={handleBack}
                  nextLabel={isLastQuestion ? ui.submit : ui.next}
                  backLabel={ui.back}
                  videoWaitingLabel={ui.videoWaiting}
                  videoEyebrow={ui.videoEyebrow}
                  locale={locale}
                />
              </motion.div>
            </AnimatePresence>
          </>
        )}

        {step === questions.length + 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="text-center">
            <SuccessCheck />
            <p className="text-base font-medium" style={{ color: 'var(--accent)' }}>
              {redirecting ? ui.redirecting : ui.thankYou}
            </p>
          </motion.div>
        )}
      </div>
    </div>
  )
}

export default function QuestionFlow() {
  return (
    <Suspense fallback={null}>
      <FlowInner />
    </Suspense>
  )
}
