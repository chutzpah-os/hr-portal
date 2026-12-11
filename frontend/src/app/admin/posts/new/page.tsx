import PostForm from '../PostForm'

export default function NewPostPage() {
  return (
    <div>
      <h1 style={{ fontSize: '1.3rem', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>
        New post
      </h1>
      <PostForm mode="new" />
    </div>
  )
}
