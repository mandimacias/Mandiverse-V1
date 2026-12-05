import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import type { Metadata } from 'next'
import { ArrowLeft } from 'lucide-react'
import { auth } from '@/lib/auth'
import { getFanProfile } from '@/app/actions/fan'
import { TERMS_VERSION } from '@/lib/legal'
import { AccountForm } from '@/components/auth/account-form'
import { AccountActions } from '@/components/auth/account-actions'
import { TermsGate } from '@/components/auth/terms-gate'

export const metadata: Metadata = { title: 'Your fan account | The Mandiverse' }

export default async function AccountPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) redirect('/sign-in')

  const profile = await getFanProfile()
  const needsTerms = !profile || profile.termsVersion !== TERMS_VERSION

  return (
    <div className="h-dvh overflow-y-auto">
      <main className="mx-auto flex max-w-lg flex-col gap-10 px-6 py-12">
        <Link
          href="/"
          className="flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to the Mandiverse
        </Link>

        <header className="flex flex-col gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-sixteen">Fan Club</p>
          <h1 className="font-display text-3xl font-semibold text-balance">
            Hi, {profile?.displayName || session.user.name}
          </h1>
          <p className="text-sm text-muted-foreground">Signed in as {session.user.email}</p>
        </header>

        {needsTerms ? (
          <TermsGate />
        ) : (
          <AccountForm
            profile={{
              displayName: profile.displayName ?? '',
              city: profile.city ?? '',
              favoriteWorld: profile.favoriteWorld ?? '',
              marketingOptIn: profile.marketingOptIn,
              termsAcceptedAt: profile.termsAcceptedAt.toISOString(),
            }}
          />
        )}

        <AccountActions />
      </main>
    </div>
  )
}
