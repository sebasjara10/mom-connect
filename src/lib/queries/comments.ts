import { createClient } from '@/lib/supabase/server'
import type { CommentWithMeta, Comment } from '@/lib/types'

type CommentRow = Comment & {
  profiles: { id: string; username: string; avatar_url: string | null }
}

export async function getComments(postId: string, userId?: string | null): Promise<CommentWithMeta[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('comments')
    .select('*, profiles:author_id ( id, username, avatar_url )')
    .eq('post_id', postId)
    .order('relevance_score', { ascending: false })
    .order('created_at', { ascending: true })

  if (error || !data) return []

  const rows = data as unknown as CommentRow[]

  let userRatings: Record<string, number> = {}
  if (userId && rows.length > 0) {
    const commentIds = rows.map((c) => c.id)
    const { data: ratings } = await supabase
      .from('comment_ratings')
      .select('comment_id, score')
      .eq('user_id', userId)
      .in('comment_id', commentIds)
    const typedRatings = (ratings ?? []) as unknown as { comment_id: string; score: number }[]
    userRatings = Object.fromEntries(typedRatings.map((r) => [r.comment_id, r.score]))
  }

  const flat: CommentWithMeta[] = rows.map((c) => ({
    ...c,
    user_rating: userRatings[c.id] ?? null,
    replies: [] as CommentWithMeta[],
  }))

  // Build tree (max depth 3 is enforced in rendering)
  const map = new Map<string, CommentWithMeta>()
  const roots: CommentWithMeta[] = []
  flat.forEach((c) => map.set(c.id, c))
  flat.forEach((c) => {
    if (c.parent_id && map.has(c.parent_id)) {
      map.get(c.parent_id)!.replies!.push(c)
    } else {
      roots.push(c)
    }
  })

  return roots
}
