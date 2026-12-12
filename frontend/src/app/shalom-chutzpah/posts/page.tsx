import { getAllPosts } from '@/lib/blog'
import PostsTable from './PostsTable'

export default function AdminPostsPage() {
  const posts = getAllPosts()
  const bySlug = new Map<
    string,
    { title: string; date: string; langs: string[]; category: string; groups: string[] }
  >()

  for (const post of posts) {
    const existing = bySlug.get(post.slug)
    if (!existing) {
      bySlug.set(post.slug, {
        title: post.title,
        date: post.date,
        langs: [post.lang],
        category: post.category,
        groups: post.groups,
      })
    } else {
      existing.langs.push(post.lang)
      if (post.lang === 'en') {
        existing.title = post.title
        existing.date = post.date
        existing.category = post.category
        existing.groups = post.groups
      }
    }
  }

  const rows = Array.from(bySlug.entries()).map(([slug, meta]) => ({ slug, ...meta }))

  return <PostsTable rows={rows} />
}
