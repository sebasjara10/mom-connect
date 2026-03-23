import { z } from 'zod'

export const commentSchema = z.object({
  body: z.string().min(1, 'Comment cannot be empty').max(2000),
  parent_id: z.string().uuid().optional().nullable(),
})

export type CommentFormValues = z.infer<typeof commentSchema>
