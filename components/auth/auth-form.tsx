'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { recordTermsAcceptance } from '@/app/actions/fan'
import { MINIMUM_AGE } from '@/lib/legal'
import { safeNextPath } from '@/lib/safe-next-path'

const inputClass =
  'h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-sixteen focus-visible:ring-2 focus-visible:ring-ring'

export function AuthForm({ mode, next }: { mode: 'sign-in' | 'sign-up'; next?: string | null }) {
  const router = useRouter()
  const nextPath = safeNextPath(next)
  const isSignUp = mode === 'sign-up'
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const form = new FormData(e.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const name = String(form.get('name') ?? '').trim().slice(0, 40)
    const acceptedTerms = form.get('terms') === 'on'
    const marketingOptIn = form.get('marketing') === 'on'

    if (isSignUp && !acceptedTerms) {
      setError('Please agree to the Terms and Privacy Policy to create an account.')
      return
    }

    setLoading(true)
    const { error } = isSignUp
      ? await authClient.signUp.email({ email, password, name })
      : await authClient.signIn.email({ email, password })

    if (error) {
      setLoading(false)
      setError(
        isSignUp
          ? 'We could not create that account. Try a different email or a longer password.'
          : 'Email or password is incorrect.',
      )
      return
    }

    if (isSignUp) {
      try {
        await recordTermsAcceptance({ acceptedTerms, marketingOptIn })
      } catch {
        // The account page will ask again if this did not save.
      }
    }

    router.push(nextPath ?? '/account')
    router.refresh()
  }

  return (
    <div className="h-dvh overflow-y-auto">
      <main className="mx-auto flex min-h-full max-w-sm flex-col justify-center gap-8 px-6 py-12">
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
            {isSignUp ? 'Join the Mandiverse' : 'Welcome back'}
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {isSignUp
              ? 'Create a fan account to save your profile across every world.'
              : 'Sign in to your fan account.'}
          </p>
        </header>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate={false}>
          {isSignUp && (
            <div className="flex flex-col gap-2">
              <label htmlFor="name" className="text-sm font-medium">Name</label>
              <input id="name" name="name" required maxLength={40} autoComplete="name" className={inputClass} />
            </div>
          )}
          <div className="flex flex-col gap-2">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-sm font-medium">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              maxLength={128}
              autoComplete={isSignUp ? 'new-password' : 'current-password'}
              aria-describedby={isSignUp ? 'password-hint' : undefined}
              className={inputClass}
            />
            {isSignUp && (
              <p id="password-hint" className="text-xs text-muted-foreground">At least 8 characters.</p>
            )}
          </div>

          {isSignUp && (
            <fieldset className="flex flex-col gap-3 pt-2">
              <legend className="sr-only">Agreements</legend>
              <label className="flex items-start gap-3 text-sm leading-relaxed">
                <input type="checkbox" name="terms" required className="mt-1 size-4 accent-sixteen" />
                <span>
                  {"I'm at least "}{MINIMUM_AGE}{' and I agree to the '}
                  <Link href="/terms" target="_blank" className="text-sixteen underline underline-offset-4">Terms of Service</Link>
                  {' and '}
                  <Link href="/privacy" target="_blank" className="text-sixteen underline underline-offset-4">Privacy Policy</Link>.
                </span>
              </label>
              <label className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                <input type="checkbox" name="marketing" className="mt-1 size-4 accent-sixteen" />
                <span>Send me news about new music and drops. Optional, unsubscribe anytime.</span>
              </label>
            </fieldset>
          )}

          {error && (
            <p role="alert" className="text-sm text-sixteen">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-2 h-11 rounded-full bg-sixteen text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {loading ? 'Please wait...' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          {isSignUp ? 'Already a member? ' : 'New here? '}
          <Link
            href={`${isSignUp ? '/sign-in' : '/sign-up'}${nextPath ? `?next=${encodeURIComponent(nextPath)}` : ''}`}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {isSignUp ? 'Sign in' : 'Create an account'}
          </Link>
        </p>
      </main>
    </div>
  )
}
