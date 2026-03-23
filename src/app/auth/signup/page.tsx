import { SignupForm } from '@/components/auth/SignupForm'

export default function SignupPage() {
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-xl border bg-white p-8 shadow-sm">
        <h1 className="mb-2 text-2xl font-bold text-gray-900">Join MomConnect</h1>
        <p className="mb-6 text-sm text-gray-600">Create your account to join the community.</p>
        <SignupForm />
      </div>
    </main>
  )
}
