import { getFeed, getCategories } from '@/lib/queries/posts'
import { createClient } from '@/lib/supabase/server'
import { PostCard } from '@/components/posts/PostCard'
import { Sidebar } from '@/components/layout/Sidebar'
import { SearchFilter } from '@/components/search/SearchFilter'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

interface HomePageProps {
  searchParams: Promise<{ q?: string; type?: string; category?: string; page?: string }>
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [posts, categories] = await Promise.all([
    getFeed({
      query: params.q,
      type: params.type,
      categorySlug: params.category,
      page: params.page ? Number(params.page) : 1,
      userId: user?.id,
    }),
    getCategories(),
  ])

  return (
    <main className="mx-auto flex max-w-5xl gap-6 px-4 py-6">
      <Sidebar />

      <div className="flex-1 space-y-4">
        <Suspense fallback={<Skeleton className="h-10 w-full" />}>
          <SearchFilter categories={categories} />
        </Suspense>

        {posts.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-white p-12 text-center text-gray-500">
            <p className="text-lg font-medium">No posts yet</p>
            <p className="mt-1 text-sm">Be the first to share something with the community!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
