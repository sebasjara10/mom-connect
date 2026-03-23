import { CommentItem } from './CommentItem'
import { CommentForm } from './CommentForm'
import type { CommentWithMeta } from '@/lib/types'

interface CommentThreadProps {
  comments: CommentWithMeta[]
  postId: string
  currentUserId?: string | null
}

export function CommentThread({ comments, postId, currentUserId }: CommentThreadProps) {
  return (
    <section className="space-y-6">
      <h2 className="text-lg font-semibold">
        {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
      </h2>

      {currentUserId ? (
        <CommentForm postId={postId} />
      ) : (
        <p className="rounded-lg border border-dashed p-4 text-center text-sm text-gray-500">
          <a href="/auth/login" className="text-rose-600 hover:underline">
            Sign in
          </a>{' '}
          to leave a comment.
        </p>
      )}

      {comments.length > 0 && (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              currentUserId={currentUserId}
            />
          ))}
        </div>
      )}
    </section>
  )
}
