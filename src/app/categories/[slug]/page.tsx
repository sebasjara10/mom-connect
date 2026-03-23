import { getFeed, getCategories } from '@/lib/queries/posts'
import { createClient } from '@/lib/supabase/server'
import { PostCard } from '@/components/posts/PostCard'
import { Sidebar } from '@/components/layout/Sidebar'
import { SearchFilter } from '@/components/search/SearchFilter'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Skeleton } from '@/components/ui/skeleton'

interface CategoryPageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ q?: string; type?: string; page?: string }>
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { slug } = await params
  const sp = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [posts, categories] = await Promise.all([
    getFeed({
      categorySlug: slug,
      query: sp.q,
      type: sp.type,
      page: sp.page ? Number(sp.page) : 1,
      userId: user?.id,
    }),
    getCategories(),
  ])

  const category = categories.find((c) => c.slug === slug)
  if (!category) notFound()

  return (
    <main className="mx-auto flex max-w-5xl gap-6 px-4 py-6">
      <Sidebar activeSlug={slug} />

      <div className="flex-1 space-y-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{category.icon}</span>
          <h1 className="text-xl font-bold text-gray-900">{category.name}</h1>
        </div>

        <Suspense fallback={<Skeleton className="h-10 w-full" />}>
          <SearchFilter categories={categories} />
        </Suspense>

        {posts.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-white p-12 text-center text-gray-500">
            <p className="text-lg font-medium">No posts in this category yet</p>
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
