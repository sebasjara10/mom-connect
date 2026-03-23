'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function upsertPostRating(postId: string, score: number) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase.from('post_ratings').upsert(
    { post_id: postId, user_id: user.id, score },
    { onConflict: 'post_id,user_id' }
  )

  if (error) return { error: error.message }

  revalidatePath(`/posts/${postId}`)
  revalidatePath('/')
}

export async function upsertCommentRating(commentId: string, postId: string, score: number) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase.from('comment_ratings').upsert(
    { comment_id: commentId, user_id: user.id, score },
    { onConflict: 'comment_id,user_id' }
  )

  if (error) return { error: error.message }

  revalidatePath(`/posts/${postId}`)
}
