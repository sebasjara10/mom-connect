'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { Search } from 'lucide-react'
import type { Category } from '@/lib/types'

interface SearchFilterProps {
  categories: Category[]
}

const POST_TYPES = [
  { value: '', label: 'All types' },
  { value: 'question', label: 'Questions' },
  { value: 'event', label: 'Events' },
  { value: 'sale', label: 'For Sale' },
  { value: 'recommendation', label: 'Recommendations' },
]

export function SearchFilter({ categories }: SearchFilterProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const updateParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (value) {
        params.set(key, value)
      } else {
        params.delete(key)
      }
      params.delete('page')
      router.push(`${pathname}?${params.toString()}`)
    },
    [router, pathname, searchParams]
  )

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-400" />
        <Input
          className="pl-8"
          placeholder="Search posts..."
          defaultValue={searchParams.get('q') ?? ''}
          onChange={(e) => {
            clearTimeout((window as unknown as { _searchTimer: ReturnType<typeof setTimeout> })._searchTimer)
            ;(window as unknown as { _searchTimer: ReturnType<typeof setTimeout> })._searchTimer = setTimeout(
              () => updateParam('q', e.target.value),
              300
            )
          }}
        />
      </div>

      <select
        className="rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
        value={searchParams.get('type') ?? ''}
        onChange={(e) => updateParam('type', e.target.value)}
      >
        {POST_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      <select
        className="rounded-md border border-gray-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-500"
        value={searchParams.get('category') ?? ''}
        onChange={(e) => updateParam('category', e.target.value)}
      >
        <option value="">All categories</option>
        {categories.map((cat) => (
          <option key={cat.id} value={cat.slug}>
            {cat.icon} {cat.name}
          </option>
        ))}
      </select>
    </div>
  )
}
