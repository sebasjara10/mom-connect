import { LoginForm } from '@/components/auth/LoginForm'

interface LoginPageProps {
  searchParams: Promise<{ redirectTo?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="mb-6 text-2xl font-bold text-gray-900">Welcome back</h1>
        <LoginForm redirectTo={params.redirectTo} />
      </div>
    </main>
  )
}
