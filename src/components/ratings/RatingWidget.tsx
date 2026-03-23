'use client'

import { useState, useTransition } from 'react'
import { Star } from 'lucide-react'
import { upsertPostRating } from '@/lib/actions/ratings'
import { cn } from '@/lib/utils'

interface RatingWidgetProps {
  postId: string
  currentUserRating: number | null
  averageScore: number
  isLoggedIn: boolean
}

export function RatingWidget({
  postId,
  currentUserRating,
  averageScore,
  isLoggedIn,
}: RatingWidgetProps) {
  const [hovered, setHovered] = useState(0)
  const [optimistic, setOptimistic] = useState<number | null>(currentUserRating)
  const [isPending, startTransition] = useTransition()

  const displayRating = hovered || optimistic || 0

  const handleRate = (score: number) => {
    if (!isLoggedIn) return
    setOptimistic(score)
    startTransition(async () => {
      await upsertPostRating(postId, score)
    })
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            disabled={!isLoggedIn || isPending}
            onClick={() => handleRate(star)}
            onMouseEnter={() => isLoggedIn && setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            className={cn(
              'rounded p-0.5 transition-colors',
              isLoggedIn ? 'cursor-pointer hover:scale-110' : 'cursor-default'
            )}
            title={isLoggedIn ? `Rate ${star}` : 'Sign in to rate'}
          >
            <Star
              className={cn(
                'h-5 w-5 transition-colors',
                star <= displayRating
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-none text-gray-300'
              )}
            />
          </button>
        ))}
      </div>
      <span className="text-sm text-gray-500">
        {averageScore.toFixed(1)}
        {optimistic && (
          <span className="ml-1 text-xs text-gray-400">(your rating: {optimistic})</span>
        )}
      </span>
    </div>
  )
}
