import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { PostTypeBadge } from './PostTypeBadge'
import { RatingDisplay } from '@/components/ratings/RatingDisplay'
import type { PostWithMeta } from '@/lib/types'
import { formatDistanceToNow } from 'date-fns'
import { MessageCircle, CheckCircle2 } from 'lucide-react'
import Link from 'next/link'

export function PostCard({ post }: { post: PostWithMeta }) {
  const profile = post.profiles as PostWithMeta['profiles']
  const category = post.categories as PostWithMeta['categories']

  return (
    <article className="rounded-xl border bg-white p-4 shadow-sm transition hover:shadow-md">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <PostTypeBadge type={post.type} />
        <span className="text-xs text-gray-500">
          {category.icon} {category.name}
        </span>
        {post.is_resolved && (
          <span className="flex items-center gap-1 text-xs text-green-600">
            <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
          </span>
        )}
      </div>

      <Link href={`/posts/${post.id}`} className="group block">
        <h2 className="mb-1 text-base font-semibold text-gray-900 group-hover:text-rose-600 line-clamp-2">
          {post.title}
        </h2>
        <p className="line-clamp-2 text-sm text-gray-600">{post.body}</p>
      </Link>

      {post.type === 'event' && post.event_date && (
        <p className="mt-1.5 text-xs text-gray-500">
          {new Date(post.event_date).toLocaleDateString(undefined, {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
          {post.event_location && ` · ${post.event_location}`}
        </p>
      )}

      {post.type === 'sale' && post.price != null && (
        <p className="mt-1.5 text-sm font-semibold text-green-700">
          ${Number(post.price).toFixed(2)}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <Avatar className="h-5 w-5">
            <AvatarImage src={profile.avatar_url ?? undefined} />
            <AvatarFallback>{profile.username[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <Link href={`/profile/${profile.username}`} className="hover:underline">
            {profile.username}
          </Link>
          <span>·</span>
          <span>{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</span>
        </div>
        <div className="flex items-center gap-3">
          <RatingDisplay score={post.relevance_score} />
          <span className="flex items-center gap-1">
            <MessageCircle className="h-4 w-4" />
            {post.comment_count}
          </span>
        </div>
      </div>
    </article>
  )
}
