'use client'

import { useState, useTransition } from 'react'
import { createComment } from '@/lib/actions/comments'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface CommentFormProps {
  postId: string
  parentId?: string | null
  onCancel?: () => void
  placeholder?: string
}

export function CommentForm({ postId, parentId, onCancel, placeholder }: CommentFormProps) {
  const [body, setBody] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    const formData = new FormData()
    formData.set('body', body)
    if (parentId) formData.set('parent_id', parentId)

    startTransition(async () => {
      const result = await createComment(postId, formData)
      if (result?.error) {
        setError(result.error)
      } else {
        setBody('')
        onCancel?.()
      }
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      <Textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={placeholder ?? 'Write a comment...'}
        rows={3}
        className="resize-none"
        disabled={isPending}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={isPending || !body.trim()}>
          {isPending ? 'Posting...' : 'Post Comment'}
        </Button>
        {onCancel && (
          <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
