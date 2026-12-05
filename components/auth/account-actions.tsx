'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { deleteMyAccount } from '@/app/actions/fan'

export function AccountActions() {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [confirming, setConfirming] = useState(false)

  function signOut() {
    startTransition(async () => {
      await authClient.signOut()
      router.push('/')
      router.refresh()
    })
  }

  function deleteAccount() {
    startTransition(async () => {
      await deleteMyAccount()
      await authClient.signOut().catch(() => {})
      router.push('/')
      router.refresh()
    })
  }

  return (
    <section aria-labelledby="account-heading" className="flex flex-col gap-4 border-t border-border pt-8">
      <h2 id="account-heading" className="font-display text-lg font-semibold">Account</h2>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={signOut}
          disabled={pending}
          className="h-10 rounded-full border border-border px-5 text-sm font-medium transition-colors hover:border-foreground disabled:opacity-60"
        >
          Sign out
        </button>
        {confirming ? (
          <>
            <button
              type="button"
              onClick={deleteAccount}
              disabled={pending}
              className="h-10 rounded-full bg-sixteen px-5 text-sm font-semibold text-background disabled:opacity-60"
            >
              Yes, permanently delete
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="h-10 px-3 text-sm text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="h-10 px-3 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Delete my account and data
          </button>
        )}
      </div>
    </section>
  )
}
