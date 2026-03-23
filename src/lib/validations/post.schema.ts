import { z } from 'zod'

export const postSchema = z.object({
  type: z.enum(['question', 'event', 'sale', 'recommendation']),
  category_id: z.number().int().positive(),
  title: z.string().min(5, 'Title must be at least 5 characters').max(200),
  body: z.string().min(10, 'Body must be at least 10 characters').max(5000),
  event_date: z.string().optional().nullable(),
  event_location: z.string().max(200).optional().nullable(),
  price: z.number().min(0).optional().nullable(),
})

export type PostFormValues = z.infer<typeof postSchema>
