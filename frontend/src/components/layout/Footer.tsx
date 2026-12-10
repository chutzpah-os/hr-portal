'use client'

import { Link as LocaleLink } from '@/navigation'
import { saveReturnUrl } from '@/lib/lpReturn'

const SOCIAL_LINKS = [
  {
    label: 'LinkedIn',
    href: 'https://linkedin.com/in/hanielrolemberg',
    external: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: 'Book a call',
    href: '/contact',
    external: false,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
      </svg>
    ),
  },
  {
    label: 'Email',
    href: 'mailto:contact@hanielrolemberg.com',
    external: true,
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
      </svg>
    ),
  },
]

const iconButtonStyle = {
  width: '52px',
  height: '52px',
  borderRadius: '32px',
  backgroundColor: 'var(--white-10)',
  color: 'var(--white-60)',
}

const handleIconHoverEnter = (e: React.MouseEvent<HTMLElement>) => {
  e.currentTarget.style.backgroundColor = 'var(--white-15)'
  e.currentTarget.style.color = 'var(--white-100)'
}

const handleIconHoverLeave = (e: React.MouseEvent<HTMLElement>) => {
  e.currentTarget.style.backgroundColor = 'var(--white-10)'
  e.currentTarget.style.color = 'var(--white-60)'
}

export default function Footer() {
  return (
    <footer
      className="no-print"
      style={{ borderTop: '1px solid var(--white-25)' }}
    >
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 max-w-content mx-auto px-5 py-6 md:px-10">
        {/* Social icons */}
        <div className="flex items-center gap-3">
          {SOCIAL_LINKS.map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={link.label}
                className="flex items-center justify-center transition-colors duration-200"
                style={iconButtonStyle}
                onMouseEnter={handleIconHoverEnter}
                onMouseLeave={handleIconHoverLeave}
              >
                {link.icon}
              </a>
            ) : (
              <LocaleLink
                key={link.label}
                href={link.href}
                onClick={saveReturnUrl}
                aria-label={link.label}
                className="flex items-center justify-center transition-colors duration-200"
                style={iconButtonStyle}
                onMouseEnter={handleIconHoverEnter}
                onMouseLeave={handleIconHoverLeave}
              >
                {link.icon}
              </LocaleLink>
            )
          )}
        </div>

        {/* Copyright + legal */}
        <div className="flex items-center gap-4">
          <p className="text-xs uppercase tracking-widest" style={{ color: 'var(--white-35)' }}>
            © 2026 Haniel Rolemberg. All rights reserved.
          </p>
          <LocaleLink
            href="/privacy"
            className="text-xs uppercase tracking-widest underline transition-colors duration-200"
            style={{ color: 'var(--white-35)' }}
          >
            Privacy
          </LocaleLink>
        </div>
      </div>
    </footer>
  )
}
