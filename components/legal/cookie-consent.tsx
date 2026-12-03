'use client'

import Link from 'next/link'
import { Analytics } from '@vercel/analytics/next'
import { setConsent, useConsent } from '@/lib/consent'

export function CookieConsent() {
  const consent = useConsent()

  return (
    <>
      {consent === 'all' && process.env.NODE_ENV === 'production' && <Analytics />}
      {consent === null && (
        <div
          role="dialog"
          aria-live="polite"
          aria-labelledby="cookie-title"
          aria-describedby="cookie-desc"
          className="fixed inset-x-4 bottom-4 z-[100] mx-auto flex max-w-xl flex-col gap-4 rounded-2xl border bg-panel p-5 text-foreground shadow-2xl backdrop-blur-xl md:flex-row md:items-end"
        >
          <div className="flex flex-1 flex-col gap-1.5">
            <p id="cookie-title" className="font-display text-sm font-semibold">
              Cookies in the Mandiverse
            </p>
            <p id="cookie-desc" className="text-sm leading-relaxed text-muted-foreground">
              We use essential cookies to keep you signed in, and optional analytics to improve the site. No ads, no
              selling data.{' '}
              <Link href="/cookies" className="text-sixteen underline underline-offset-2">
                Cookie Policy
              </Link>
            </p>
          </div>
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => setConsent('essential')}
              className="rounded-full border px-4 py-2 text-sm font-medium transition-colors hover:bg-card"
            >
              Essential only
            </button>
            <button
              type="button"
              onClick={() => setConsent('all')}
              className="rounded-full bg-sixteen px-4 py-2 text-sm font-semibold text-background transition-opacity hover:opacity-90"
            >
              Accept all
            </button>
          </div>
        </div>
      )}
    </>
  )
}
