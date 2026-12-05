'use server'

import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { fanProfile, user } from '@/lib/db/schema'
import { TERMS_VERSION } from '@/lib/legal'

const WORLDS = ['sixteen', 'cosmic', 'other'] as const

async function getUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) throw new Error('Unauthorized')
  return session.user.id
}

function cleanText(value: unknown, max: number) {
  if (typeof value !== 'string') return null
  const trimmed = value.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  return trimmed ? trimmed.slice(0, max) : null
}

export async function getFanProfile() {
  const userId = await getUserId()
  const [profile] = await db.select().from(fanProfile).where(eq(fanProfile.userId, userId)).limit(1)
  return profile ?? null
}

export async function recordTermsAcceptance(input: { acceptedTerms: boolean; marketingOptIn: boolean }) {
  const userId = await getUserId()
  if (input.acceptedTerms !== true) return { ok: false as const, error: 'You must accept the Terms to continue.' }

  const now = new Date()
  await db
    .insert(fanProfile)
    .values({
      userId,
      marketingOptIn: input.marketingOptIn === true,
      termsVersion: TERMS_VERSION,
      termsAcceptedAt: now,
    })
    .onConflictDoUpdate({
      target: fanProfile.userId,
      set: {
        marketingOptIn: input.marketingOptIn === true,
        termsVersion: TERMS_VERSION,
        termsAcceptedAt: now,
        updatedAt: now,
      },
    })
  return { ok: true as const }
}

export async function updateFanProfile(formData: FormData) {
  const userId = await getUserId()
  const favorite = cleanText(formData.get('favoriteWorld'), 20)

  const values = {
    displayName: cleanText(formData.get('displayName'), 40),
    city: cleanText(formData.get('city'), 60),
    favoriteWorld: favorite && (WORLDS as readonly string[]).includes(favorite) ? favorite : null,
    marketingOptIn: formData.get('marketingOptIn') === 'on',
    updatedAt: new Date(),
  }

  const updated = await db
    .update(fanProfile)
    .set(values)
    .where(eq(fanProfile.userId, userId))
    .returning({ userId: fanProfile.userId })

  if (updated.length === 0) return { ok: false as const, error: 'Please accept the Terms first.' }
  revalidatePath('/account')
  return { ok: true as const }
}

export async function deleteMyAccount() {
  const userId = await getUserId()
  await db.delete(fanProfile).where(eq(fanProfile.userId, userId))
  // Sessions and credentials cascade from the user row.
  await db.delete(user).where(eq(user.id, userId))
  return { ok: true as const }
}
