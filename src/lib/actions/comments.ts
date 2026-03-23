'use server'

import { createClient } from '@/lib/supabase/server'
import { commentSchema } from '@/lib/validations/comment.schema'
import { revalidatePath } from 'next/cache'

export async function createComment(postId: string, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const raw = {
    body: formData.get('body'),
    parent_id: formData.get('parent_id') || null,
  }

  const parsed = commentSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { error } = await supabase
    .from('comments')
    .insert({ ...parsed.data, post_id: postId, author_id: user.id })

  if (error) return { error: error.message }

  revalidatePath(`/posts/${postId}`)
}

export async function deleteComment(commentId: string, postId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId)
    .eq('author_id', user.id)

  if (error) return { error: error.message }

  revalidatePath(`/posts/${postId}`)
}
