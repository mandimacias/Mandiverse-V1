'use client'

import { useSyncExternalStore } from 'react'
import { CONSENT_COOKIE, type ConsentChoice } from '@/lib/legal'

const listeners = new Set<() => void>()

function read(): ConsentChoice | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${CONSENT_COOKIE}=([^;]*)`))
  const value = match?.[1]
  return value === 'all' || value === 'essential' ? value : null
}

export function setConsent(choice: ConsentChoice | null) {
  const secure = location.protocol === 'https:' ? '; Secure' : ''
  document.cookie =
    choice === null
      ? `${CONSENT_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax${secure}`
      : `${CONSENT_COOKIE}=${choice}; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax${secure}`
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

// undefined on the server, null when no choice has been made yet.
export function useConsent(): ConsentChoice | null | undefined {
  return useSyncExternalStore(subscribe, read, () => undefined)
}
