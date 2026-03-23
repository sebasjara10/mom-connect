// Placeholder — replace with: npx supabase gen types typescript --project-id <ref>

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          full_name: string | null
          avatar_url: string | null
          bio: string | null
          created_at: string
        }
        Insert: {
          id: string
          username: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          username?: string
          full_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          id: number
          slug: string
          name: string
          icon: string | null
        }
        Insert: {
          id?: number
          slug: string
          name: string
          icon?: string | null
        }
        Update: {
          id?: number
          slug?: string
          name?: string
          icon?: string | null
        }
        Relationships: []
      }
      posts: {
        Row: {
          id: string
          author_id: string
          category_id: number
          type: 'question' | 'event' | 'sale' | 'recommendation'
          title: string
          body: string
          event_date: string | null
          event_location: string | null
          price: number | null
          relevance_score: number
          is_resolved: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          author_id: string
          category_id: number
          type: 'question' | 'event' | 'sale' | 'recommendation'
          title: string
          body: string
          event_date?: string | null
          event_location?: string | null
          price?: number | null
          relevance_score?: number
          is_resolved?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          author_id?: string
          category_id?: number
          type?: 'question' | 'event' | 'sale' | 'recommendation'
          title?: string
          body?: string
          event_date?: string | null
          event_location?: string | null
          price?: number | null
          relevance_score?: number
          is_resolved?: boolean
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'posts_author_id_fkey'
            columns: ['author_id']
            isOneToOne: false
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'posts_category_id_fkey'
            columns: ['category_id']
            isOneToOne: false
            referencedRelation: 'categories'
            referencedColumns: ['id']
          }
        ]
      }
      post_ratings: {
        Row: {
          id: string
          post_id: string
          user_id: string
          score: number
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          user_id: string
          score: number
          created_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          user_id?: string
          score?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'post_ratings_post_id_fkey'
            columns: ['post_id']
            isOneToOne: false
            referencedRelation: 'posts'
            referencedColumns: ['id']
          }
        ]
      }
      comments: {
        Row: {
          id: string
          post_id: string
          author_id: string
          parent_id: string | null
          body: string
          relevance_score: number
          created_at: string
        }
        Insert: {
          id?: string
          post_id: string
          author_id: string
          parent_id?: string | null
          body: string
          relevance_score?: number
          created_at?: string
        }
        Update: {
          id?: string
          post_id?: string
          author_id?: string
          parent_id?: string | null
          body?: string
          relevance_score?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'comments_post_id_fkey'
            columns: ['post_id']
            isOneToOne: false
            referencedRelation: 'posts'
            referencedColumns: ['id']
          }
        ]
      }
      comment_ratings: {
        Row: {
          id: string
          comment_id: string
          user_id: string
          score: number
          created_at: string
        }
        Insert: {
          id?: string
          comment_id: string
          user_id: string
          score: number
          created_at?: string
        }
        Update: {
          id?: string
          comment_id?: string
          user_id?: string
          score?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'comment_ratings_comment_id_fkey'
            columns: ['comment_id']
            isOneToOne: false
            referencedRelation: 'comments'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      post_type: 'question' | 'event' | 'sale' | 'recommendation'
    }
    CompositeTypes: Record<string, never>
  }
}

type PublicSchema = Database[Extract<keyof Database, 'public'>]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema['Tables'] & PublicSchema['Views'])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions['schema']]['Tables'] &
        Database[PublicTableNameOrOptions['schema']]['Views'])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions['schema']]['Tables'] &
      Database[PublicTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema['Tables'] & PublicSchema['Views'])
    ? (PublicSchema['Tables'] & PublicSchema['Views'])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never
