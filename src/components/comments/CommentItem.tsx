'use client'

import { useState, useTransition } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { CommentForm } from './CommentForm'
import { deleteComment } from '@/lib/actions/comments'
import { upsertCommentRating } from '@/lib/actions/ratings'
import { Star, Trash2, MessageCircle } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { cn } from '@/lib/utils'
import type { CommentWithMeta } from '@/lib/types'

interface CommentItemProps {
  comment: CommentWithMeta
  postId: string
  currentUserId?: string | null
  depth?: number
}

export function CommentItem({ comment, postId, currentUserId, depth = 0 }: CommentItemProps) {
  const [showReply, setShowReply] = useState(false)
  const [hovered, setHovered] = useState(0)
  const [optimisticRating, setOptimisticRating] = useState<number | null>(comment.user_rating ?? null)
  const [isPending, startTransition] = useTransition()

  const profile = comment.profiles as CommentWithMeta['profiles']
  const isOwner = currentUserId === comment.author_id

  const handleRate = (score: number) => {
    if (!currentUserId) return
    setOptimisticRating(score)
    startTransition(async () => {
      await upsertCommentRating(comment.id, postId, score)
    })
  }

  const handleDelete = () => {
    startTransition(async () => {
      await deleteComment(comment.id, postId)
    })
  }

  const displayRating = hovered || optimisticRating || 0

  return (
    <div className={cn('flex gap-3', depth > 0 && 'ml-8 border-l-2 border-gray-100 pl-4')}>
      <Avatar className="mt-0.5 h-7 w-7 shrink-0">
        <AvatarImage src={profile.avatar_url ?? undefined} />
        <AvatarFallback className="text-xs">{profile.username[0].toUpperCase()}</AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-1">
        <div className="flex items-center gap-2 text-sm">
          <span className="font-medium">{profile.username}</span>
          <span className="text-gray-400 text-xs">
            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
          </span>
        </div>

        <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.body}</p>

        <div className="flex items-center gap-3 pt-1">
          {/* Star rating */}
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                disabled={!currentUserId || isPending}
                onClick={() => handleRate(star)}
                onMouseEnter={() => currentUserId && setHovered(star)}
                onMouseLeave={() => setHovered(0)}
                className={cn('p-0.5', currentUserId ? 'cursor-pointer' : 'cursor-default')}
              >
                <Star
                  className={cn(
                    'h-3.5 w-3.5',
                    star <= displayRating
                      ? 'fill-amber-400 text-amber-400'
                      : 'fill-none text-gray-300'
                  )}
                />
              </button>
            ))}
          </div>
          <span className="text-xs text-gray-500">{comment.relevance_score.toFixed(1)}</span>

          {depth < 3 && currentUserId && (
            <button
              onClick={() => setShowReply(!showReply)}
              className="flex items-center gap-1 text-xs text-gray-500 hover:text-rose-600"
            >
              <MessageCircle className="h-3.5 w-3.5" />
              Reply
            </button>
          )}

          {isOwner && (
            <button
              onClick={handleDelete}
              disabled={isPending}
              className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {showReply && (
          <div className="pt-2">
            <CommentForm
              postId={postId}
              parentId={comment.id}
              onCancel={() => setShowReply(false)}
              placeholder={`Reply to ${profile.username}...`}
            />
          </div>
        )}

        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-3 space-y-3">
            {comment.replies.map((reply) => (
              <CommentItem
                key={reply.id}
                comment={reply}
                postId={postId}
                currentUserId={currentUserId}
                depth={depth + 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
