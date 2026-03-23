'use server'

import { createClient } from '@/lib/supabase/server'
import { postSchema } from '@/lib/validations/post.schema'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function createPost(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const priceRaw = formData.get('price')
  const raw = {
    type: formData.get('type'),
    category_id: Number(formData.get('category_id')),
    title: formData.get('title'),
    body: formData.get('body'),
    event_date: formData.get('event_date') || null,
    event_location: formData.get('event_location') || null,
    price: priceRaw ? Number(priceRaw) : null,
  }

  const parsed = postSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { data, error } = await supabase
    .from('posts')
    .insert({ ...parsed.data, author_id: user.id })
    .select('id')
    .single()

  if (error) return { error: error.message }

  revalidatePath('/')
  redirect(`/posts/${data.id}`)
}

export async function updatePost(postId: string, formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Unauthorized' }

  const priceRaw = formData.get('price')
  const raw = {
    type: formData.get('type'),
    category_id: Number(formData.get('category_id')),
    title: formData.get('title'),
    body: formData.get('body'),
    event_date: formData.get('event_date') || null,
    event_location: formData.get('event_location') || null,
    price: priceRaw ? Number(priceRaw) : null,
  }

  const parsed = postSchema.safeParse(raw)
  if (!parsed.success) return { error: parsed.error.issues[0].message }

  const { error } = await supabase
    .from('posts')
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq('id', postId)
    .eq('author_id', user.id)

  if (error) return { error: error.message }

  revalidatePath(`/posts/${postId}`)
  revalidatePath('/')
  redirect(`/posts/${postId}`)
}

export async function deletePost(postId: string): Promise<void> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  await supabase.from('posts').delete().eq('id', postId).eq('author_id', user.id)

  revalidatePath('/')
  redirect('/')
}

export async function toggleResolved(postId: string, resolved: boolean): Promise<void> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  const { error } = await supabase
    .from('posts')
    .update({ is_resolved: resolved })
    .eq('id', postId)
    .eq('author_id', user.id)

  if (!error) revalidatePath(`/posts/${postId}`)
}
