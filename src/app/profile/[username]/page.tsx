import { getProfile } from '@/lib/queries/profiles'
import { createClient } from '@/lib/supabase/server'
import { PostCard } from '@/components/posts/PostCard'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import type { PostWithMeta } from '@/lib/types'

interface PublicProfilePageProps {
  params: Promise<{ username: string }>
}

export default async function PublicProfilePage({ params }: PublicProfilePageProps) {
  const { username } = await params
  const profile = await getProfile(username)
  if (!profile) notFound()

  const supabase = await createClient()
  const { data: rawPosts } = await supabase
    .from('posts')
    .select(
      '*, profiles:author_id(id,username,avatar_url), categories:category_id(id,slug,name,icon), comment_count:comments(count)'
    )
    .eq('author_id', profile.id)
    .order('created_at', { ascending: false })
    .limit(20)
  const posts = (rawPosts ?? []) as unknown as (Record<string, unknown> & { id: string })[]

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 space-y-8">
      <div className="rounded-xl border bg-white p-6 shadow-sm flex items-start gap-4">
        <Avatar className="h-16 w-16">
          <AvatarImage src={profile.avatar_url ?? undefined} />
          <AvatarFallback className="text-2xl">{profile.username[0].toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-xl font-bold">{profile.full_name ?? profile.username}</h1>
          <p className="text-gray-500">@{profile.username}</p>
          {profile.bio && <p className="mt-2 text-sm text-gray-600">{profile.bio}</p>}
          <p className="mt-1 text-xs text-gray-400">
            Joined {format(new Date(profile.created_at), 'MMMM yyyy')}
          </p>
        </div>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Posts by {profile.username}</h2>
        {posts.length === 0 ? (
          <p className="text-gray-500">No posts yet.</p>
        ) : (
          posts.map((post) => {
            const p = {
              ...post,
              comment_count: (post.comment_count as { count: number }[])?.[0]?.count ?? 0,
            }
            return <PostCard key={post.id} post={p as unknown as PostWithMeta} />
          })
        )}
      </section>
    </main>
  )
}
