"use client"

import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { buildAvatarRig } from "@/lib/avatar-mesh"
import { DEFAULT_PERSONAS, loadActivePersonaId, loadSavedPersonas, Persona } from "@/lib/avatar-personas"
import { DANCE_STATE_EVENT, DANCE_TOGGLE_EVENT } from "@/components/dance-button"

const WALK_GAIT = 3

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
  const walking = useRef(false)
  const dancing = useRef(false)
  const danceBlend = useRef(0)

  useEffect(() => {
    setPersona(loadActivePersona())
  }, [])

  useEffect(() => {
    const onToggle = () => {
      dancing.current = !dancing.current
      window.dispatchEvent(new CustomEvent(DANCE_STATE_EVENT, { detail: dancing.current }))
    }
    window.addEventListener(DANCE_TOGGLE_EVENT, onToggle)
    return () => window.removeEventListener(DANCE_TOGGLE_EVENT, onToggle)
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
    // Hysteresis keeps tiny speed wobbles from flickering the walk on and off.
    walking.current = walking.current ? speed.current > 0.25 : speed.current > 0.5
    if (walking.current && dancing.current) {
      dancing.current = false
      window.dispatchEvent(new CustomEvent(DANCE_STATE_EVENT, { detail: false }))
    }
    // The rig derives its leg phase from time * speed, so a measured (jittery) speed makes the
    // legs stutter. A fixed gait, the same one the treadmill uses, keeps the stride smooth.
    // Sliding onto a seat or into a hug moves the group, which would otherwise read as walking.
    const gait = walkInPlace || (walking.current && k < 0.05 && hk < 0.05) ? WALK_GAIT : 0
    const t = state.clock.elapsedTime
    rig.updateAnimation(t, gait)
    const lerp = THREE.MathUtils.lerp
    danceBlend.current += ((dancing.current ? 1 : 0) - danceBlend.current) * Math.min(1, dt * 6)
    const dk = danceBlend.current
    // Saturday Night Fever point: left hand on the hip, right arm jabs up-and-out then sweeps
    // back in across the body. Sharpening the sine makes each point snap and hold on the beat.
    const wave = Math.sin(t * 4.2)
    const point = 0.5 + 0.5 * Math.sign(wave) * Math.pow(Math.abs(wave), 0.35)
    // The rig never writes these channels, so they are set outright (scaled by the blend)
    // to ease back to rest when the dance ends instead of freezing mid-pose.
    // The rig faces +z, so `leftArm` (built at -x) is her anatomical right. On that arm a
    // negative z swings the hand outward; on `rightArm` (at +x) outward is positive z.
    rig.torso.rotation.z = (point - 0.5) * 0.14 * dk
    rig.head.rotation.x = -point * 0.25 * dk
    rig.leftArm.rotation.y = 0
    rig.rightArm.rotation.y = 0
    rig.leftForearm.rotation.z = 0
    rig.rightForearm.rotation.z = -1.7 * dk
    rig.rightLeg.rotation.z = point * 0.15 * dk
    if (dk > 0.001) {
      rig.hips.position.y += Math.abs(Math.sin(t * 8.4)) * 0.04 * dk
      rig.hips.rotation.z = lerp(rig.hips.rotation.z, (0.5 - point) * 0.24, dk)
      rig.hips.rotation.y = lerp(rig.hips.rotation.y, (point - 0.5) * 0.2, dk)
      rig.head.rotation.z = lerp(rig.head.rotation.z, (point - 0.5) * 0.3, dk)

      rig.leftArm.rotation.x = lerp(rig.leftArm.rotation.x, lerp(-0.55, -0.15, point), dk)
      rig.leftArm.rotation.z = lerp(rig.leftArm.rotation.z, lerp(0.55, -2.5, point), dk)
      rig.leftForearm.rotation.x = lerp(rig.leftForearm.rotation.x, lerp(-0.3, 0, point), dk)

      rig.rightArm.rotation.x = lerp(rig.rightArm.rotation.x, 0.25, dk)
      rig.rightArm.rotation.z = lerp(rig.rightArm.rotation.z, 0.8, dk)
      rig.rightForearm.rotation.x = lerp(rig.rightForearm.rotation.x, -0.15, dk)

      rig.leftLeg.rotation.x = lerp(rig.leftLeg.rotation.x, -(1 - point) * 0.2, dk)
      rig.leftShin.rotation.x = lerp(rig.leftShin.rotation.x, (1 - point) * 0.35, dk)
      rig.rightLeg.rotation.x = lerp(rig.rightLeg.rotation.x, -point * 0.12, dk)
      rig.rightShin.rotation.x = lerp(rig.rightShin.rotation.x, point * 0.2, dk)
    }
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
