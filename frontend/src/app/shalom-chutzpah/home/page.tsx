import Link from 'next/link'
import { readLocalNamespace, MESSAGE_LOCALES, type MessageLocale } from '@/lib/messagesJson'
import HomeTextForm from './HomeTextForm'

export default function HomeTextPage() {
  const namespace = readLocalNamespace('home')
  const fieldKeys = Object.keys(namespace.en ?? {})
  const initialValues = Object.fromEntries(
    MESSAGE_LOCALES.map((locale) => [locale, namespace[locale] ?? {}]),
  ) as Record<MessageLocale, Record<string, string>>

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Home page text</h1>
        <Link
          href="/shalom-chutzpah/home/videos"
          style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--accent)', textDecoration: 'none' }}
        >
          Manage featured videos →
        </Link>
      </div>
      <HomeTextForm initialValues={initialValues} fieldKeys={fieldKeys} />
    </div>
  )
}
