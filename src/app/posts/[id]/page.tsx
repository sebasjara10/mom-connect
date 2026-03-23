import { getPost } from '@/lib/queries/posts'
import { getComments } from '@/lib/queries/comments'
import { createClient } from '@/lib/supabase/server'
import { PostTypeBadge } from '@/components/posts/PostTypeBadge'
import { RatingWidget } from '@/components/ratings/RatingWidget'
import { CommentThread } from '@/components/comments/CommentThread'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { buttonVariants } from '@/lib/button-variants'
import { notFound } from 'next/navigation'
import { format } from 'date-fns'
import { CalendarDays, MapPin, DollarSign, CheckCircle2, Pencil, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { deletePost, toggleResolved } from '@/lib/actions/posts'

interface PostPageProps {
  params: Promise<{ id: string }>
}

export default async function PostPage({ params }: PostPageProps) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const [post, comments] = await Promise.all([
    getPost(id, user?.id),
    getComments(id, user?.id),
  ])

  if (!post) notFound()

  const profile = post.profiles as typeof post.profiles
  const category = post.categories as typeof post.categories
  const isOwner = user?.id === post.author_id

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 space-y-8">
      {/* Post header */}
      <article className="rounded-xl border bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <PostTypeBadge type={post.type} />
          <Badge variant="outline">
            {category.icon} {category.name}
          </Badge>
          {post.is_resolved && (
            <span className="flex items-center gap-1 text-sm text-green-600 font-medium">
              <CheckCircle2 className="h-4 w-4" /> Resolved
            </span>
          )}
        </div>

        <h1 className="text-2xl font-bold text-gray-900">{post.title}</h1>

        {/* Event details */}
        {post.type === 'event' && (
          <div className="flex flex-wrap gap-4 text-sm text-gray-600">
            {post.event_date && (
              <span className="flex items-center gap-1.5">
                <CalendarDays className="h-4 w-4 text-rose-500" />
                {format(new Date(post.event_date), 'EEEE, MMMM d, yyyy · h:mm a')}
              </span>
            )}
            {post.event_location && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-rose-500" />
                {post.event_location}
              </span>
            )}
          </div>
        )}

        {/* Sale price */}
        {post.type === 'sale' && post.price != null && (
          <div className="flex items-center gap-1.5 text-lg font-semibold text-green-700">
            <DollarSign className="h-5 w-5" />
            {Number(post.price).toFixed(2)}
          </div>
        )}

        <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{post.body}</p>

        {/* Meta row */}
        <div className="flex items-center justify-between border-t pt-4">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Avatar className="h-7 w-7">
              <AvatarImage src={profile.avatar_url ?? undefined} />
              <AvatarFallback>{profile.username[0].toUpperCase()}</AvatarFallback>
            </Avatar>
            <Link href={`/profile/${profile.username}`} className="hover:underline font-medium">
              {profile.username}
            </Link>
            <span>·</span>
            <span>{format(new Date(post.created_at), 'MMM d, yyyy')}</span>
          </div>

          <RatingWidget
            postId={post.id}
            currentUserRating={post.user_rating ?? null}
            averageScore={post.relevance_score}
            isLoggedIn={!!user}
          />
        </div>

        {/* Owner actions */}
        {isOwner && (
          <div className="flex gap-2 border-t pt-4">
            <Link href={`/posts/${post.id}/edit`} className={buttonVariants({ size: 'sm', variant: 'outline' })}>
              <Pencil className="mr-1.5 h-4 w-4" /> Edit
            </Link>
            {post.type === 'question' && (
              <form action={toggleResolved.bind(null, post.id, !post.is_resolved)}>
                <Button size="sm" variant="outline" type="submit">
                  <CheckCircle2 className="mr-1.5 h-4 w-4" />
                  {post.is_resolved ? 'Reopen' : 'Mark Resolved'}
                </Button>
              </form>
            )}
            <form action={deletePost.bind(null, post.id)}>
              <Button size="sm" variant="destructive" type="submit">
                <Trash2 className="mr-1.5 h-4 w-4" /> Delete
              </Button>
            </form>
          </div>
        )}
      </article>

      {/* Comments */}
      <CommentThread comments={comments} postId={post.id} currentUserId={user?.id} />
    </main>
  )
}
