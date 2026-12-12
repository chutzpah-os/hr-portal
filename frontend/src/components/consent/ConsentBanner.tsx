'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'
import { getConsent, setConsent } from '@/lib/consent'
import { trackPageview } from '@/lib/trackPageview'

export default function ConsentBanner() {
  const t = useTranslations('cookieConsent')
  const locale = useLocale()
  const pathname = usePathname()
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(getConsent() === null)
  }, [])

  function handleAccept() {
    setConsent('granted')
    setVisible(false)
    trackPageview(pathname, locale)
  }

  function handleDecline() {
    setConsent('denied')
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[300] no-print"
      style={{ padding: '1rem' }}
    >
      <div
        className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        style={{
          background: 'rgb(255,255,255)',
          color: 'var(--white-100)',
          border: '1px solid var(--white-15)',
          borderRadius: 10,
          padding: '1rem 1.25rem',
          boxShadow: '0 12px 40px rgba(0,0,0,0.3)',
        }}
      >
        <p className="text-sm" style={{ margin: 0, lineHeight: 1.5 }}>
          {t('message')}
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={handleDecline}
            className="text-sm"
            style={{
              padding: '0.5rem 1rem',
              background: 'none',
              border: '1px solid var(--white-30)',
              borderRadius: 6,
              color: 'inherit',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {t('decline')}
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="text-sm"
            style={{
              padding: '0.5rem 1rem',
              background: 'var(--accent)',
              border: '1px solid var(--accent)',
              borderRadius: 6,
              color: '#fff',
              fontWeight: 600,
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {t('accept')}
          </button>
        </div>
      </div>
    </div>
  )
}
