'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { recordTermsAcceptance } from '@/app/actions/fan'
import { MINIMUM_AGE } from '@/lib/legal'

export function TermsGate() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await recordTermsAcceptance({
        acceptedTerms: data.get('terms') === 'on',
        marketingOptIn: data.get('marketing') === 'on',
      })
      if (!res.ok) return setError(res.error)
      router.refresh()
    })
  }

  return (
    <section aria-labelledby="terms-heading" className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6">
      <h2 id="terms-heading" className="font-display text-lg font-semibold">Review our updated Terms</h2>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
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
          <span>Send me news about new music and drops.</span>
        </label>
        {error && <p role="alert" className="text-sm text-sixteen">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="h-11 w-fit rounded-full bg-sixteen px-6 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {pending ? 'Saving...' : 'Agree and continue'}
        </button>
      </form>
    </section>
  )
}
