'use client'

import { useState, useTransition } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { postSchema, type PostFormValues } from '@/lib/validations/post.schema'
import { createPost, updatePost } from '@/lib/actions/posts'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Category, Post } from '@/lib/types'

const POST_TYPES = [
  { value: 'question', label: 'Question', emoji: '❓' },
  { value: 'event', label: 'Event', emoji: '📅' },
  { value: 'sale', label: 'For Sale', emoji: '🛍️' },
  { value: 'recommendation', label: 'Recommendation', emoji: '⭐' },
] as const

interface PostFormProps {
  categories: Category[]
  post?: Post // provided when editing
}

export function PostForm({ categories, post }: PostFormProps) {
  const isEditing = !!post
  const [serverError, setServerError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      type: post?.type ?? 'question',
      category_id: post?.category_id ?? categories[0]?.id,
      title: post?.title ?? '',
      body: post?.body ?? '',
      event_date: post?.event_date ?? null,
      event_location: post?.event_location ?? null,
      price: post?.price ?? null,
    },
  })

  const postType = watch('type')

  const onSubmit = (values: PostFormValues) => {
    setServerError(null)
    const formData = new FormData()
    Object.entries(values).forEach(([k, v]) => {
      if (v != null) formData.set(k, String(v))
    })

    startTransition(async () => {
      const result = isEditing
        ? await updatePost(post.id, formData)
        : await createPost(formData)
      if (result?.error) setServerError(result.error)
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {/* Post type selector */}
      <div>
        <Label className="mb-2 block">Post Type</Label>
        <div className="flex flex-wrap gap-2">
          {POST_TYPES.map((t) => (
            <label
              key={t.value}
              className="cursor-pointer"
            >
              <input
                type="radio"
                value={t.value}
                {...register('type')}
                className="peer sr-only"
              />
              <span className="flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-medium transition peer-checked:border-rose-500 peer-checked:bg-rose-50 peer-checked:text-rose-700 hover:bg-gray-50">
                {t.emoji} {t.label}
              </span>
            </label>
          ))}
        </div>
        {errors.type && <p className="mt-1 text-sm text-red-600">{errors.type.message}</p>}
      </div>

      {/* Category */}
      <div>
        <Label htmlFor="category_id">Category</Label>
        <select
          id="category_id"
          {...register('category_id', { valueAsNumber: true })}
          className="mt-1 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
        {errors.category_id && (
          <p className="mt-1 text-sm text-red-600">{errors.category_id.message}</p>
        )}
      </div>

      {/* Title */}
      <div>
        <Label htmlFor="title">Title</Label>
        <Input id="title" {...register('title')} className="mt-1" placeholder="What's on your mind?" />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>}
      </div>

      {/* Body */}
      <div>
        <Label htmlFor="body">Details</Label>
        <Textarea
          id="body"
          {...register('body')}
          className="mt-1 resize-none"
          rows={5}
          placeholder="Share more details..."
        />
        {errors.body && <p className="mt-1 text-sm text-red-600">{errors.body.message}</p>}
      </div>

      {/* Event-specific fields */}
      {postType === 'event' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="event_date">Event Date</Label>
            <Input
              id="event_date"
              type="datetime-local"
              {...register('event_date')}
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="event_location">Location</Label>
            <Input
              id="event_location"
              {...register('event_location')}
              className="mt-1"
              placeholder="Address or online link"
            />
          </div>
        </div>
      )}

      {/* Sale-specific fields */}
      {postType === 'sale' && (
        <div>
          <Label htmlFor="price">Price ($)</Label>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0"
            {...register('price', { valueAsNumber: true, setValueAs: (v) => v === '' ? null : Number(v) })}
            className="mt-1"
            placeholder="0.00"
          />
          {errors.price && <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>}
        </div>
      )}

      {serverError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{serverError}</div>
      )}

      <Button type="submit" disabled={isPending} className="w-full bg-rose-600 hover:bg-rose-700">
        {isPending ? 'Saving...' : isEditing ? 'Update Post' : 'Publish Post'}
      </Button>
    </form>
  )
}
