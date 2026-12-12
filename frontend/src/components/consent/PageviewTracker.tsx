'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { useLocale } from 'next-intl'
import { trackPageview } from '@/lib/trackPageview'

export default function PageviewTracker() {
  const pathname = usePathname()
  const locale = useLocale()

  useEffect(() => {
    trackPageview(pathname, locale)
  }, [pathname, locale])

  return null
}
