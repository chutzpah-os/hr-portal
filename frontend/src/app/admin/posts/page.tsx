import Link from 'next/link'
import { getAllPosts } from '@/lib/blog'

export default function AdminPostsPage() {
  const posts = getAllPosts()
  const bySlug = new Map<string, { title: string; date: string; langs: string[] }>()

  for (const post of posts) {
    const existing = bySlug.get(post.slug)
    if (!existing) {
      bySlug.set(post.slug, { title: post.title, date: post.date, langs: [post.lang] })
    } else {
      existing.langs.push(post.lang)
      if (post.lang === 'en') {
        existing.title = post.title
        existing.date = post.date
      }
    }
  }

  const rows = Array.from(bySlug.entries()).sort((a, b) => (a[1].date > b[1].date ? -1 : 1))

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Posts</h1>
        <Link
          href="/admin/posts/new"
          style={{ background: 'rgba(240,240,250,0.9)', color: '#000', padding: '0.5rem 1rem', fontSize: '0.85rem' }}
        >
          + New post
        </Link>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
        <thead>
          <tr style={{ textAlign: 'left', borderBottom: '1px solid rgba(240,240,250,0.2)' }}>
            <th style={{ padding: '0.5rem 0' }}>Title</th>
            <th>Date</th>
            <th>Locales</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map(([slug, meta]) => (
            <tr key={slug} style={{ borderBottom: '1px solid rgba(240,240,250,0.08)' }}>
              <td style={{ padding: '0.6rem 0' }}>{meta.title}</td>
              <td>{meta.date}</td>
              <td>
                {meta.langs.sort().map((lang) => (
                  <span
                    key={lang}
                    style={{
                      display: 'inline-block',
                      marginRight: '0.3rem',
                      padding: '0.1rem 0.4rem',
                      fontSize: '0.7rem',
                      border: '1px solid rgba(240,240,250,0.3)',
                      textTransform: 'uppercase',
                    }}
                  >
                    {lang}
                  </span>
                ))}
              </td>
              <td>
                <Link href={`/admin/posts/${slug}/edit`} style={{ textDecoration: 'underline' }}>
                  Edit
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
