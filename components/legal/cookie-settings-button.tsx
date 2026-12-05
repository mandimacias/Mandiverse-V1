'use client'

import { setConsent, useConsent } from '@/lib/consent'

export function CookieSettingsButton() {
  const consent = useConsent()
  const label = consent === 'all' ? 'Analytics allowed' : consent === 'essential' ? 'Essential only' : 'Not chosen yet'

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-sm text-muted-foreground">
        Current choice: <strong className="text-foreground">{consent === undefined ? '…' : label}</strong>
      </span>
      <button
        type="button"
        onClick={() => setConsent(null)}
        className="rounded-full border px-4 py-2 text-sm font-medium transition-colors hover:bg-card"
      >
        Change cookie settings
      </button>
    </div>
  )
}
