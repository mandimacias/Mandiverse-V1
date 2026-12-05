import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { auth } from '@/lib/auth'
import { AuthForm } from '@/components/auth/auth-form'
import { safeNextPath } from '@/lib/safe-next-path'

export const metadata: Metadata = { title: 'Join the fan club | The Mandiverse' }

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>
}) {
  const next = safeNextPath((await searchParams).next)
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect(next ?? '/account')
  return <AuthForm mode="sign-up" next={next} />
}
