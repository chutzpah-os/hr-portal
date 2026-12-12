import { getAllPosts } from '@/lib/blog'
import PostForm from '../PostForm'

export default function NewPostPage() {
  const posts = getAllPosts()
  const existingSlugs = Array.from(new Set(posts.map((p) => p.slug)))
  const existingGroups = Array.from(new Set(posts.flatMap((p) => p.groups))).sort()

  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>
        New post
      </h1>
      <PostForm mode="new" existingSlugs={existingSlugs} existingGroups={existingGroups} />
    </div>
  )
}
