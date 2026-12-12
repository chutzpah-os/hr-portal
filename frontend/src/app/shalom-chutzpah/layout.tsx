import type { Metadata } from 'next'
import Sidebar from './Sidebar'

export const metadata: Metadata = {
  title: 'Internal',
  robots: { index: false, follow: false },
}

export default function AnnexLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="annex-shell" style={{ background: 'rgb(255,255,255)', color: 'var(--white-100)', minHeight: '100vh', display: 'flex', overflowX: 'hidden' }}>
      <style>{`
        .annex-shell { overflow-x: hidden; }
        .annex-main { min-width: 0; }
        .annex-main img, .annex-main svg, .annex-main pre, .annex-main code, .annex-main table {
          max-width: 100%;
        }
        @media (max-width: 768px) {
          .annex-shell { flex-direction: column; }
          .annex-sidebar {
            width: 100% !important;
            min-height: auto !important;
            flex-direction: row !important;
            align-items: center !important;
            padding: 0.75rem 1rem !important;
            border-right: none !important;
            border-bottom: 1px solid var(--white-15);
            overflow-x: auto;
          }
          .annex-sidebar-nav { flex-direction: row !important; gap: 0.5rem !important; }
          .annex-main { padding: 1.25rem !important; max-width: 100% !important; }
        }
      `}</style>
      <Sidebar />
      <main className="annex-main" style={{ flex: 1, padding: '2rem', maxWidth: 960 }}>{children}</main>
    </div>
  )
}
