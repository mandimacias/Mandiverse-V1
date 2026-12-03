"use client"

import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { buildAvatarRig } from "@/lib/avatar-mesh"
import { DEFAULT_PERSONAS, loadActivePersonaId, loadSavedPersonas, Persona } from "@/lib/avatar-personas"

function loadActivePersona(): Persona {
  const saved = loadSavedPersonas()
  const id = loadActivePersonaId()
  return saved.find((p) => p.id === id) ?? saved[0] ?? DEFAULT_PERSONAS[0]
}

/**
 * Renders the visitor's active persona from the Avatar Studio. Place it inside
 * the moving player group; it reads that group's motion to drive the walk cycle.
 */
export function WorldAvatar({ height = 1.75 }: { height?: number }) {
  const [persona, setPersona] = useState<Persona | null>(null)
  const holder = useRef<THREE.Group>(null)
  const lastPos = useMemo(() => new THREE.Vector3(), [])
  const curPos = useMemo(() => new THREE.Vector3(), [])
  const speed = useRef(0)
  const primed = useRef(false)

  useEffect(() => {
    setPersona(loadActivePersona())
  }, [])

  const rig = useMemo(() => {
    if (!persona) return null
    const r = buildAvatarRig(persona, { showNameplate: false })
    const box = new THREE.Box3().setFromObject(r.root)
    const size = box.getSize(new THREE.Vector3())
    const scale = size.y > 0 ? height / size.y : 1
    r.root.scale.setScalar(scale)
    r.root.position.y = -box.min.y * scale
    return r
  }, [persona, height])

  useEffect(() => () => rig?.dispose(), [rig])

  useFrame((state, delta) => {
    const h = holder.current
    if (!rig || !h) return
    h.getWorldPosition(curPos)
    const dt = Math.max(delta, 1e-3)
    const raw = primed.current ? Math.hypot(curPos.x - lastPos.x, curPos.z - lastPos.z) / dt : 0
    primed.current = true
    lastPos.copy(curPos)
    speed.current += (Math.min(raw, 6) - speed.current) * Math.min(1, dt * 10)
    rig.updateAnimation(state.clock.elapsedTime, speed.current < 0.05 ? 0 : speed.current)
  })

  return <group ref={holder}>{rig && <primitive object={rig.root} />}</group>
}
