import { createClient } from '@/lib/supabase/server'
import type { PostWithMeta } from '@/lib/types'

interface GetFeedOptions {
  categorySlug?: string | null
  type?: string | null
  query?: string | null
  page?: number
  userId?: string | null
}

const PAGE_SIZE = 20

export async function getFeed({
  categorySlug,
  type,
  query,
  page = 1,
  userId,
}: GetFeedOptions = {}): Promise<PostWithMeta[]> {
  const supabase = await createClient()
  const offset = (page - 1) * PAGE_SIZE

  let dbQuery = supabase
    .from('posts')
    .select(
      `
      *,
      profiles:author_id ( id, username, avatar_url ),
      categories:category_id ( id, slug, name, icon ),
      comment_count:comments(count)
    `
    )
    .order('relevance_score', { ascending: false })
    .order('created_at', { ascending: false })
    .range(offset, offset + PAGE_SIZE - 1)

  if (categorySlug) {
    const supabase2 = await createClient()
    const { data: cat } = await supabase2
      .from('categories')
      .select('id')
      .eq('slug', categorySlug)
      .single()
    if (cat) dbQuery = dbQuery.eq('category_id', cat.id)
  }

  if (type && ['question', 'event', 'sale', 'recommendation'].includes(type)) {
    dbQuery = dbQuery.eq('type', type as PostWithMeta['type'])
  }

  if (query) {
    dbQuery = dbQuery.textSearch('fts', query, { type: 'plain' })
  }

  const { data, error } = await dbQuery

  if (error) {
    console.error('getFeed error:', error)
    return []
  }

  const posts = (data ?? []) as unknown as (PostWithMeta & {
    comment_count: { count: number }[]
  })[]

  let userRatings: Record<string, number> = {}
  if (userId && posts.length > 0) {
    const postIds = posts.map((p) => p.id)
    const { data: ratings } = await (await createClient())
      .from('post_ratings')
      .select('post_id, score')
      .eq('user_id', userId)
      .in('post_id', postIds)
    userRatings = Object.fromEntries((ratings ?? []).map((r) => [r.post_id, r.score]))
  }

  return posts.map((p) => ({
    ...p,
    comment_count: p.comment_count?.[0]?.count ?? 0,
    user_rating: userRatings[p.id] ?? null,
  })) as unknown as PostWithMeta[]
}

export async function getPost(postId: string, userId?: string | null): Promise<PostWithMeta | null> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('posts')
    .select(
      `
      *,
      profiles:author_id ( id, username, avatar_url ),
      categories:category_id ( id, slug, name, icon ),
      comment_count:comments(count)
    `
    )
    .eq('id', postId)
    .single()

  if (error || !data) return null

  let userRating: number | null = null
  if (userId) {
    const { data: rating } = await supabase
      .from('post_ratings')
      .select('score')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .single()
    userRating = rating?.score ?? null
  }

  const post = data as unknown as PostWithMeta & { comment_count: { count: number }[] }
  return {
    ...post,
    comment_count: post.comment_count?.[0]?.count ?? 0,
    user_rating: userRating,
  } as unknown as PostWithMeta
}

export async function getCategories(): Promise<import('@/lib/types').Category[]> {
  const supabase = await createClient()
  const { data } = await supabase.from('categories').select('*').order('name')
  return (data ?? []) as import('@/lib/types').Category[]
}
