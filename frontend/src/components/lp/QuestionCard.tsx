'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import type { LpQuestion } from '@/data/lpQuestions'
import GatedYouTubePlayer from './GatedYouTubePlayer'

const SITE_URL = 'https://hanielrolemberg.com'

interface QuestionCardProps {
  question: LpQuestion
  value: string
  onChange: (value: string) => void
  onNext: () => void
  onBack: () => void
  nextLabel: string
  backLabel: string
  videoWaitingLabel: (secondsLeft: number) => string
  videoEyebrow: string
  locale: string
}

export default function QuestionCard({
  question,
  value,
  onChange,
  onNext,
  onBack,
  nextLabel,
  backLabel,
  videoWaitingLabel,
  videoEyebrow,
  locale,
}: QuestionCardProps) {
  const isVideo = question.type === 'video'
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null)
  const [videoEnded, setVideoEnded] = useState(false)
  const [minWatched, setMinWatched] = useState(false)

  useEffect(() => {
    if (!isVideo) return
    setSecondsLeft(null)
    setVideoEnded(false)
    setMinWatched(false)
  }, [isVideo, question.id])

  const canAdvance = isVideo ? (videoEnded || minWatched) : question.type === 'choice' ? !!value : true

  return (
    <div>
      <h1
        className="mb-6 font-bold leading-tight"
        style={{
          color: 'var(--white-100)',
          fontSize: 'clamp(1.4rem, 3.5vw, 2rem)',
          letterSpacing: '-0.02em',
          fontFamily: 'var(--font-syne)',
        }}
      >
        {question.prompt}
      </h1>

      {question.type === 'text' && (
        <div>
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={question.placeholder}
            rows={3}
            autoFocus
            className="w-full text-base px-4 py-3 rounded-xl outline-none transition-all duration-200 placeholder:opacity-35 resize-none"
            style={{ border: '1px solid rgba(10,10,15,0.12)', backgroundColor: 'rgb(255,255,255)', color: 'var(--white-90)', boxShadow: '0 0 0 0 transparent' }}
            onFocus={(e) => {
              e.currentTarget.style.border = '1px solid rgba(212,119,90,0.45)'
              e.currentTarget.style.boxShadow = '0 0 0 4px var(--accent-dim)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.border = '1px solid rgba(10,10,15,0.12)'
              e.currentTarget.style.boxShadow = '0 0 0 0 transparent'
            }}
          />
          {question.note && (
            <motion.p
              className="text-sm mt-3 leading-relaxed"
              style={{ color: 'var(--white-50)' }}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.15 }}
            >
              {question.note}{' '}
              {question.noteLinkHref && question.noteLinkLabel && (
                <a
                  href={`${SITE_URL}/${locale}${question.noteLinkHref}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium"
                  style={{ color: 'var(--accent)' }}
                >
                  {question.noteLinkLabel}
                </a>
              )}
            </motion.p>
          )}
        </div>
      )}

      {question.type === 'choice' && (
        <motion.div
          className="flex flex-col gap-2"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
        >
          {question.choices?.map((choice) => {
            const selected = value === choice.value
            return (
              <motion.button
                key={choice.value}
                type="button"
                onClick={() => onChange(choice.value)}
                variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } }}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.99 }}
                className="flex items-center gap-3 text-left text-sm px-4 py-3 rounded-xl transition-colors duration-200"
                style={{
                  border: `1px solid ${selected ? 'var(--accent)' : 'rgba(10,10,15,0.12)'}`,
                  backgroundColor: selected ? 'var(--accent-dim)' : 'rgb(255,255,255)',
                  color: selected ? 'var(--accent)' : 'var(--white-80)',
                }}
              >
                <span
                  className="flex items-center justify-center shrink-0 rounded-full"
                  style={{
                    width: '16px',
                    height: '16px',
                    border: `1.5px solid ${selected ? 'var(--accent)' : 'rgba(10,10,15,0.2)'}`,
                    backgroundColor: selected ? 'var(--accent)' : 'transparent',
                  }}
                >
                  {selected && (
                    <motion.svg
                      width="9"
                      height="9"
                      viewBox="0 0 16 16"
                      fill="none"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      <path d="M3 8l3.5 3.5L13 4" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </motion.svg>
                  )}
                </span>
                {choice.label}
              </motion.button>
            )
          })}
        </motion.div>
      )}

      {isVideo && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="rounded-2xl p-4"
          style={{ border: '1px solid rgba(10,10,15,0.1)', backgroundColor: 'rgba(10,10,15,0.015)' }}
        >
          <p className="text-xs uppercase tracking-widest mb-3" style={{ color: 'var(--accent)' }}>
            {videoEyebrow}
          </p>
          <GatedYouTubePlayer
            videoUrl={question.videoUrl ?? ''}
            onTick={setSecondsLeft}
            onEnded={() => setVideoEnded(true)}
            onMinimumReached={() => setMinWatched(true)}
          />
          {!minWatched && secondsLeft !== null && secondsLeft > 0 && (
            <p className="text-xs uppercase tracking-widest mt-3" style={{ color: 'var(--white-35)' }}>
              {videoWaitingLabel(secondsLeft)}
            </p>
          )}
          {question.videoSummary && (
            <div className="mt-4 pt-4" style={{ borderTop: '1px solid rgba(10,10,15,0.08)' }}>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--white-70)' }}>
                {question.videoSummary}
              </p>
              {question.videoSummaryNote && (
                <p className="text-xs mt-2 italic" style={{ color: 'var(--white-40)' }}>
                  {question.videoSummaryNote}
                </p>
              )}
            </div>
          )}
        </motion.div>
      )}

      <div className="flex items-center gap-3 mt-8">
        <motion.button
          type="button"
          onClick={onBack}
          whileHover={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}
          whileTap={{ scale: 0.96 }}
          className="text-xs uppercase tracking-widest px-6 py-3 rounded-full"
          style={{ border: '1px solid rgba(10,10,15,0.15)', color: 'var(--white-65)' }}
        >
          {backLabel}
        </motion.button>
        <motion.button
          type="button"
          onClick={onNext}
          disabled={!canAdvance}
          whileHover={canAdvance ? { opacity: 0.85 } : undefined}
          whileTap={canAdvance ? { scale: 0.96 } : undefined}
          className="text-xs uppercase tracking-widest px-6 py-3 rounded-full disabled:opacity-40"
          style={{ backgroundColor: 'var(--accent)', color: '#fff' }}
        >
          {nextLabel}
        </motion.button>
      </div>
    </div>
  )
}
