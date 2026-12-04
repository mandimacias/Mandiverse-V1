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
export function WorldAvatar({
  height = 1.75,
  sitting = false,
  hugging = false,
  airborne = false,
  walkInPlace = false,
}: {
  height?: number
  sitting?: boolean
  hugging?: boolean
  airborne?: boolean
  walkInPlace?: boolean
}) {
  const [persona, setPersona] = useState<Persona | null>(null)
  const holder = useRef<THREE.Group>(null)
  const lastPos = useMemo(() => new THREE.Vector3(), [])
  const curPos = useMemo(() => new THREE.Vector3(), [])
  const speed = useRef(0)
  const primed = useRef(false)
  const sitBlend = useRef(0)
  const hugBlend = useRef(0)
  const airBlend = useRef(0)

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
    sitBlend.current += ((sitting ? 1 : 0) - sitBlend.current) * Math.min(1, dt * 8)
    const k = sitBlend.current
    hugBlend.current += ((hugging ? 1 : 0) - hugBlend.current) * Math.min(1, dt * 7)
    airBlend.current += ((airborne ? 1 : 0) - airBlend.current) * Math.min(1, dt * 12)
    const hk = hugBlend.current
    const ak = airBlend.current
    // Sliding onto a seat or into a hug moves the group, which would otherwise read as walking.
    const gait = walkInPlace ? 3 : speed.current < 0.05 || k > 0.05 || hk > 0.05 ? 0 : speed.current
    rig.updateAnimation(state.clock.elapsedTime, gait)
    const lerp = THREE.MathUtils.lerp
    if (hk > 0.001) {
      const squeeze = Math.sin(state.clock.elapsedTime * 3) * 0.06
      rig.torso.rotation.x = lerp(rig.torso.rotation.x, 0.16, hk)
      rig.leftArm.rotation.x = lerp(rig.leftArm.rotation.x, -1.35, hk)
      rig.rightArm.rotation.x = lerp(rig.rightArm.rotation.x, -1.35, hk)
      rig.leftArm.rotation.z = lerp(rig.leftArm.rotation.z, -0.45 - squeeze, hk)
      rig.rightArm.rotation.z = lerp(rig.rightArm.rotation.z, 0.45 + squeeze, hk)
      for (const fore of [rig.leftForearm, rig.rightForearm]) fore.rotation.x = lerp(fore.rotation.x, -1.0, hk)
    }
    if (ak > 0.001) {
      for (const leg of [rig.leftLeg, rig.rightLeg]) leg.rotation.x = lerp(leg.rotation.x, -0.55, ak)
      for (const shin of [rig.leftShin, rig.rightShin]) shin.rotation.x = lerp(shin.rotation.x, 0.95, ak)
      rig.leftArm.rotation.z = lerp(rig.leftArm.rotation.z, 1.1, ak)
      rig.rightArm.rotation.z = lerp(rig.rightArm.rotation.z, -1.1, ak)
    }
    if (k > 0.001) {
      rig.hips.position.y = lerp(rig.hips.position.y, rig.baseHipY * 0.55, k)
      rig.torso.rotation.x = lerp(rig.torso.rotation.x, -0.22, k)
      for (const leg of [rig.leftLeg, rig.rightLeg]) leg.rotation.x = lerp(leg.rotation.x, -1.35, k)
      for (const shin of [rig.leftShin, rig.rightShin]) shin.rotation.x = lerp(shin.rotation.x, 1.2, k)
      for (const arm of [rig.leftArm, rig.rightArm]) arm.rotation.x = lerp(arm.rotation.x, -0.35, k)
      for (const fore of [rig.leftForearm, rig.rightForearm]) fore.rotation.x = lerp(fore.rotation.x, -0.9, k)
    }
  })

  return <group ref={holder}>{rig && <primitive object={rig.root} />}</group>
}
