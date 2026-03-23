import Link from 'next/link'

export default function AuthCodeErrorPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-2xl font-bold text-gray-900">Authentication Error</h1>
      <p className="mt-2 text-gray-600">Something went wrong during sign-in. Please try again.</p>
      <Link href="/auth/login" className="mt-4 inline-block text-rose-600 hover:underline">
        Back to login
      </Link>
    </main>
  )
}
