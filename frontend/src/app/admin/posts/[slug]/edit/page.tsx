import { notFound } from 'next/navigation'
import { readPostLocales } from '@/lib/postFile'
import PostForm from '../../PostForm'

export default async function EditPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const locales = readPostLocales(slug)

  if (Object.keys(locales).length === 0) notFound()

  const formLocales = Object.fromEntries(
    Object.entries(locales).map(([locale, data]) => [
      locale,
      {
        title: data.title,
        date: data.date,
        excerpt: data.excerpt,
        category: data.category,
        tags: data.tags.join(', '),
        groups: data.groups.join(', '),
        faqs: data.faqs,
        content: data.content,
      },
    ]),
  )

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>
        Edit: {slug}
      </h1>
      <PostForm mode="edit" initialSlug={slug} initialLocales={formLocales} />
    </div>
  )
}
