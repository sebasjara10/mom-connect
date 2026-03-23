import type { Database } from './database.types'

export type PostType = Database['public']['Enums']['post_type']

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Category = Database['public']['Tables']['categories']['Row']
export type Post = Database['public']['Tables']['posts']['Row']
export type PostRating = Database['public']['Tables']['post_ratings']['Row']
export type Comment = Database['public']['Tables']['comments']['Row']
export type CommentRating = Database['public']['Tables']['comment_ratings']['Row']

export type PostWithMeta = Post & {
  profiles: Pick<Profile, 'id' | 'username' | 'avatar_url'>
  categories: Pick<Category, 'id' | 'slug' | 'name' | 'icon'>
  comment_count: number
  user_rating?: number | null
}

export type CommentWithMeta = Comment & {
  profiles: Pick<Profile, 'id' | 'username' | 'avatar_url'>
  user_rating?: number | null
  replies?: CommentWithMeta[]
}
