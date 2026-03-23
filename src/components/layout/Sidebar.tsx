import { getCategories } from '@/lib/queries/posts'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface SidebarProps {
  activeSlug?: string
}

export async function Sidebar({ activeSlug }: SidebarProps) {
  const categories = await getCategories()

  return (
    <aside className="w-52 shrink-0">
      <nav className="sticky top-20 space-y-1">
        <Link
          href="/"
          className={cn(
            'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-rose-50',
            !activeSlug ? 'bg-rose-50 text-rose-700' : 'text-gray-700'
          )}
        >
          All Posts
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/categories/${cat.slug}`}
            className={cn(
              'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-rose-50',
              activeSlug === cat.slug ? 'bg-rose-50 text-rose-700' : 'text-gray-700'
            )}
          >
            <span>{cat.icon}</span>
            {cat.name}
          </Link>
        ))}
      </nav>
    </aside>
  )
}
