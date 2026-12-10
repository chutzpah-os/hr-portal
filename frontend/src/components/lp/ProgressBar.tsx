'use client'

import { motion } from 'framer-motion'

interface ProgressBarProps {
  current: number
  total: number
  label: string
}

export default function ProgressBar({ current, total, label }: ProgressBarProps) {
  const pct = total > 0 ? Math.min(100, Math.round(((current + 1) / total) * 100)) : 0

  return (
    <div className="mb-10">
      <div
        className="relative w-full rounded-full overflow-visible"
        style={{ height: '4px', backgroundColor: 'var(--white-10)' }}
      >
        <motion.div
          className="rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          style={{ height: '100%', backgroundColor: 'var(--accent)' }}
        />
        <motion.div
          className="absolute top-1/2 rounded-full"
          initial={{ left: 0, opacity: 0 }}
          animate={{ left: `${pct}%`, opacity: 1 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          style={{
            width: '10px',
            height: '10px',
            marginLeft: '-5px',
            marginTop: '-5px',
            backgroundColor: 'var(--accent)',
            boxShadow: '0 0 0 4px var(--accent-dim)',
          }}
        />
      </div>
      <p
        className="text-[0.65rem] uppercase tracking-widest mt-3"
        style={{ color: 'var(--white-35)' }}
      >
        {label}
      </p>
    </div>
  )
}
