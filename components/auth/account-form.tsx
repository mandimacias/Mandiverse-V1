'use client'

import { useState, useTransition } from 'react'
import Link from 'next/link'
import { updateFanProfile } from '@/app/actions/fan'

const inputClass =
  'h-11 w-full rounded-xl border border-border bg-card px-4 text-sm text-foreground outline-none transition-colors focus-visible:border-sixteen focus-visible:ring-2 focus-visible:ring-ring'

type Profile = {
  displayName: string
  city: string
  favoriteWorld: string
  marketingOptIn: boolean
  termsAcceptedAt: string
}

export function AccountForm({ profile }: { profile: Profile }) {
  const [pending, startTransition] = useTransition()
  const [status, setStatus] = useState<string | null>(null)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    setStatus(null)
    startTransition(async () => {
      const res = await updateFanProfile(data)
      setStatus(res.ok ? 'Saved.' : res.error)
    })
  }

  return (
    <section aria-labelledby="profile-heading" className="flex flex-col gap-5">
      <h2 id="profile-heading" className="font-display text-lg font-semibold">Your profile</h2>
      <form onSubmit={onSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label htmlFor="displayName" className="text-sm font-medium">Display name</label>
          <input id="displayName" name="displayName" maxLength={40} defaultValue={profile.displayName} className={inputClass} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="city" className="text-sm font-medium">City</label>
          <input id="city" name="city" maxLength={60} defaultValue={profile.city} autoComplete="address-level2" className={inputClass} />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="favoriteWorld" className="text-sm font-medium">Favorite world</label>
          <select id="favoriteWorld" name="favoriteWorld" defaultValue={profile.favoriteWorld} className={inputClass}>
            <option value="">Not sure yet</option>
            <option value="sixteen">Sixteen</option>
            <option value="cosmic">Cosmic</option>
            <option value="other">Another world</option>
          </select>
        </div>
        <label className="flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
          <input type="checkbox" name="marketingOptIn" defaultChecked={profile.marketingOptIn} className="mt-1 size-4 accent-sixteen" />
          <span>Send me news about new music and drops.</span>
        </label>

        <div className="flex items-center gap-4 pt-2">
          <button
            type="submit"
            disabled={pending}
            className="h-11 rounded-full bg-sixteen px-6 text-sm font-semibold text-background transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {pending ? 'Saving...' : 'Save changes'}
          </button>
          <p role="status" className="text-sm text-muted-foreground">{status}</p>
        </div>
      </form>
      <p className="text-xs leading-relaxed text-muted-foreground">
        {'You accepted the '}
        <Link href="/terms" className="underline underline-offset-4">Terms</Link>
        {' on '}
        {new Date(profile.termsAcceptedAt).toLocaleDateString('en-US', { dateStyle: 'long' })}.
      </p>
    </section>
  )
}
