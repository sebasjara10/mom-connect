import { Badge } from '@/components/ui/badge'
import type { PostType } from '@/lib/types'

const config: Record<PostType, { label: string; className: string }> = {
  question: { label: 'Question', className: 'bg-blue-100 text-blue-800 hover:bg-blue-100' },
  event: { label: 'Event', className: 'bg-green-100 text-green-800 hover:bg-green-100' },
  sale: { label: 'For Sale', className: 'bg-amber-100 text-amber-800 hover:bg-amber-100' },
  recommendation: { label: 'Recommendation', className: 'bg-purple-100 text-purple-800 hover:bg-purple-100' },
}

export function PostTypeBadge({ type }: { type: PostType }) {
  const { label, className } = config[type]
  return <Badge className={className}>{label}</Badge>
}
