import { createClient } from '@/lib/supabase/server'
import { getProfileById } from '@/lib/queries/profiles'
import { UserMenu } from '@/components/auth/UserMenu'
import { buttonVariants } from '@/lib/button-variants'
import Link from 'next/link'
import { PenLine } from 'lucide-react'

export async function Header() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const profile = user ? await getProfileById(user.id) : null

  return (
    <header className="sticky top-0 z-50 border-b bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-rose-600">
          MomConnect
        </Link>

        <div className="flex items-center gap-3">
          {profile ? (
            <>
              <Link href="/posts/new" className={buttonVariants({ size: 'sm', variant: 'outline' })}>
                <PenLine className="mr-1.5 h-4 w-4" />
                New Post
              </Link>
              <UserMenu profile={profile} />
            </>
          ) : (
            <>
              <Link href="/auth/login" className={buttonVariants({ size: 'sm', variant: 'ghost' })}>
                Sign in
              </Link>
              <Link href="/auth/signup" className={buttonVariants({ size: 'sm' })}>
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
