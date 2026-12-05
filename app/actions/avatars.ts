'use server'

import { headers } from 'next/headers'
import { eq } from 'drizzle-orm'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { avatarCollection } from '@/lib/db/schema'
import { normalizePersona, type Persona } from '@/lib/avatar-personas'

const MAX_PERSONAS = 50
const MAX_PAYLOAD_BYTES = 200_000

async function getOptionalUserId() {
  const session = await auth.api.getSession({ headers: await headers() })
  return session?.user?.id ?? null
}

function cleanString(value: unknown, max: number, fallback: string) {
  if (typeof value !== 'string') return fallback
  const trimmed = value.replace(/[\u0000-\u001f\u007f]/g, '').trim()
  return trimmed ? trimmed.slice(0, max) : fallback
}

function sanitizePersonas(input: unknown): Persona[] {
  if (!Array.isArray(input)) return []
  const seen = new Set<string>()
  const result: Persona[] = []
  for (const [i, raw] of input.slice(0, MAX_PERSONAS).entries()) {
    if (!raw || typeof raw !== 'object') continue
    const p = normalizePersona(raw as Partial<Persona>, i)
    const id = cleanString(p.id, 80, `persona-${i}`)
    if (seen.has(id)) continue
    seen.add(id)
    result.push({
      ...p,
      id,
      name: cleanString(p.name, 40, 'Untitled Persona'),
      vibe: cleanString(p.vibe, 60, 'Digital Alter'),
    })
  }
  return result
}

export async function getMyAvatarCollection() {
  const userId = await getOptionalUserId()
  if (!userId) return { signedIn: false as const }

  const [row] = await db
    .select({ personas: avatarCollection.personas, activeId: avatarCollection.activeId })
    .from(avatarCollection)
    .where(eq(avatarCollection.userId, userId))
    .limit(1)

  return {
    signedIn: true as const,
    personas: row ? sanitizePersonas(row.personas) : [],
    activeId: row?.activeId ?? null,
  }
}

export async function saveMyAvatarCollection(input: { personas: unknown; activeId: unknown }) {
  const userId = await getOptionalUserId()
  if (!userId) return { ok: false as const, error: 'Sign in to save your avatars.' }

  const personas = sanitizePersonas(input.personas)
  if (personas.length === 0) return { ok: false as const, error: 'Nothing to save.' }
  if (JSON.stringify(personas).length > MAX_PAYLOAD_BYTES) {
    return { ok: false as const, error: 'Too much avatar data to save.' }
  }

  const requestedActive = typeof input.activeId === 'string' ? input.activeId : ''
  const activeId = personas.some((p) => p.id === requestedActive) ? requestedActive : personas[0].id
  const now = new Date()

  await db
    .insert(avatarCollection)
    .values({ userId, personas, activeId, updatedAt: now })
    .onConflictDoUpdate({
      target: avatarCollection.userId,
      set: { personas, activeId, updatedAt: now },
    })

  return { ok: true as const }
}
