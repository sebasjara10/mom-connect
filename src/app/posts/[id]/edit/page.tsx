import { getPost } from '@/lib/queries/posts'
import { getCategories } from '@/lib/queries/posts'
import { createClient } from '@/lib/supabase/server'
import { PostForm } from '@/components/posts/PostForm'
import { notFound, redirect } from 'next/navigation'

interface EditPostPageProps {
  params: Promise<{ id: string }>
}

export default async function EditPostPage({ params }: EditPostPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  const [post, categories] = await Promise.all([getPost(id), getCategories()])

  if (!post) notFound()
  if (post.author_id !== user.id) notFound()

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Edit Post</h1>
        <PostForm categories={categories} post={post} />
      </div>
    </main>
  )
}
