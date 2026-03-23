import { getCategories } from '@/lib/queries/posts'
import { PostForm } from '@/components/posts/PostForm'

export default async function NewPostPage() {
  const categories = await getCategories()
  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Create a Post</h1>
        <PostForm categories={categories} />
      </div>
    </main>
  )
}
