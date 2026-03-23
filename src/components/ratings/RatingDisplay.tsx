import { Star } from 'lucide-react'

interface RatingDisplayProps {
  score: number // 0–5
  total?: number
}

export function RatingDisplay({ score, total }: RatingDisplayProps) {
  return (
    <span className="flex items-center gap-1 text-sm text-gray-500">
      <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
      <span className="font-medium text-gray-700">{score.toFixed(1)}</span>
      {total !== undefined && <span>({total})</span>}
    </span>
  )
}
