import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/types'

export async function getProfile(username: string): Promise<Profile | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('username', username)
    .single()
  if (error) return null
  return data as unknown as Profile
}

export async function getProfileById(id: string): Promise<Profile | null> {
  const supabase = await createClient()
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).single()
  if (error) return null
  return data as unknown as Profile
}

export async function updateProfile(
  id: string,
  updates: { full_name?: string; bio?: string; avatar_url?: string }
) {
  const supabase = await createClient()
  const { error } = await supabase.from('profiles').update(updates).eq('id', id)
  if (error) return { error: error.message }
  return { success: true }
}
