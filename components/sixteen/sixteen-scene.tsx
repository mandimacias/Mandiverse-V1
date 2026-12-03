"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Html, useGLTF, useProgress } from "@react-three/drei"
import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { worldMove } from "@/lib/world-controls"

const PINK = "#FF8FD4"
const BG = "#F3D9CB"
const SPEED = 4.6
const TURN_SPEED = 2.2
const MODEL_URL = "/models/room-web-light.glb"

// The model's floor spans x 0..14, z -11..0 with its surface at y≈0.13.
// Shift it so the room is centered on the origin and the floor sits at y=0.
const MODEL_OFFSET: [number, number, number] = [-7, -0.13, 5.5]

// The room shell is one double-sided mesh. The ceiling is always cut away, and
// VIEW_CUT is re-aimed every frame so whichever walls sit between the orbiting
// camera and the avatar are sliced off, dollhouse-style.
const CEILING_CUT = new THREE.Plane(new THREE.Vector3(0, -1, 0), 5.3)
const VIEW_CUT = new THREE.Plane(new THREE.Vector3(0, 0, -1), 5.2)
const SHELL_PLANES = [VIEW_CUT, CEILING_CUT]
const WALL_PLANES = [VIEW_CUT]
const VIEW_CUT_MARGIN = 2.4

const orbit = { yaw: 0, pitch: 0.55, dist: 7.2 }
const PITCH_MIN = 0.2
const PITCH_MAX = 1.3
const DIST_MIN = 3.5
const DIST_MAX = 11

const BOUND_X = 6.4
const BOUND_Z_MIN = -4.9
const BOUND_Z_MAX = 4.9

export type HotspotType = "diary" | "playlist" | "quiz" | "game"

type HotspotData = {
  id: string
  label: string
  type: HotspotType
  pos: [number, number, number]
  target: { size: [number, number, number]; y: number }
}

const HOTSPOTS: HotspotData[] = [
  { id: "diary", label: "Diary", type: "diary", pos: [0.4, 0, -1.3], target: { size: [1.2, 0.6, 1.2], y: 0.3 } },
  { id: "teddy", label: "Teddy Bear", type: "game", pos: [-6.0, 0, -1.8], target: { size: [1.2, 1.4, 1.2], y: 0.8 } },
  {
    id: "workout",
    label: "Workout Playlist",
    type: "playlist",
    pos: [4.0, 0, -1.4],
    target: { size: [1.6, 0.6, 2.4], y: 0.3 },
  },
  { id: "photos", label: "Photo Wall", type: "quiz", pos: [6.1, 0, 1.0], target: { size: [0.6, 2.4, 2.8], y: 2.3 } },
]

/* ---------- Room model ---------- */
function RoomModel() {
  const { scene } = useGLTF(MODEL_URL, true)
  useEffect(() => {
    scene.updateMatrixWorld(true)
    const box = new THREE.Box3()
    const root = new THREE.Matrix4().copy(scene.matrixWorld).invert()
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh || o.name === "Floor") return
      const isShell = o.name === "body"
      // Things mounted on or pushed against a wall (posters, window, bed, shelves)
      // get sliced with the wall so they don't float in front of the camera.
      box.setFromObject(m).applyMatrix4(root)
      const nearWall = box.min.x < 1.2 || box.max.x > 12.8 || box.min.z < -9.8 || box.max.z > -1.2
      if (!isShell && !nearWall) return
      const planes = isShell ? SHELL_PLANES : WALL_PLANES
      const apply = (mat: THREE.Material) => {
        const own = mat.clone()
        own.clippingPlanes = planes
        return own
      }
      m.material = Array.isArray(m.material) ? m.material.map(apply) : apply(m.material)
    })
  }, [scene])
  return <primitive object={scene} position={MODEL_OFFSET} />
}

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div
        style={{
          fontFamily: "var(--font-unbounded), sans-serif",
          fontWeight: 700,
          fontSize: 13,
          color: "#3A2734",
          whiteSpace: "nowrap",
        }}
      >
        {`Opening Sixteen's room... ${Math.round(progress)}%`}
      </div>
    </Html>
  )
}

/* ---------- Hotspot ---------- */
function Hotspot({
  data,
  active,
  onOpen,
}: {
  data: HotspotData
  active: boolean
  onOpen: (t: HotspotType) => void
}) {
  const ringMat = useRef<THREE.MeshBasicMaterial>(null)

  useFrame(() => {
    if (ringMat.current) {
      ringMat.current.opacity = THREE.MathUtils.lerp(ringMat.current.opacity, active ? 0.9 : 0.4, 0.15)
    }
  })

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[data.pos[0], 0.03, data.pos[2]]}>
        <ringGeometry args={[1.0, 1.2, 48]} />
        <meshBasicMaterial ref={ringMat} color={PINK} transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>

      {/* invisible click target over the real object in the model */}
      <mesh
        position={[data.pos[0], data.target.y, data.pos[2]]}
        visible={false}
        onClick={(e) => {
          e.stopPropagation()
          if (e.delta > 6) return
          onOpen(data.type)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          document.body.style.cursor = "pointer"
        }}
        onPointerOut={() => {
          document.body.style.cursor = "default"
        }}
      >
        <boxGeometry args={data.target.size} />
        <meshBasicMaterial />
      </mesh>

      <Html position={[data.pos[0], 2.6, data.pos[2]]} center distanceFactor={10} zIndexRange={[5, 0]}>
        <div
          style={{
            pointerEvents: "none",
            whiteSpace: "nowrap",
            fontFamily: "var(--font-unbounded), sans-serif",
            fontWeight: 700,
            fontSize: 12,
            padding: "6px 14px",
            borderRadius: 100,
            background: "rgba(255,255,255,0.82)",
            color: "#3A2734",
            border: `1px solid ${active ? PINK : "rgba(255,143,212,0.5)"}`,
            transition: "border-color .2s ease",
          }}
        >
          {data.label}
        </div>
      </Html>
    </group>
  )
}

/* ---------- Player (avatar + movement + camera + proximity) ---------- */
function Player({
  onActive,
  onOpen,
}: {
  onActive: (h: HotspotData | null) => void
  onOpen: (t: HotspotType) => void
}) {
  const { camera, gl } = useThree()
  const ref = useRef<THREE.Group>(null)
  const keys = useRef<Record<string, boolean>>({})
  const facing = useRef(0)
  const near = useRef<HotspotData | null>(null)
  const lastActive = useRef<string | null>(null)
  const camTarget = useMemo(() => new THREE.Vector3(), [])
  const lookTarget = useMemo(() => new THREE.Vector3(), [])
  const cutNormal = useMemo(() => new THREE.Vector3(), [])
  const cutPoint = useMemo(() => new THREE.Vector3(), [])
  const smooth = useRef({ yaw: orbit.yaw, pitch: orbit.pitch, dist: orbit.dist })

  useEffect(() => {
    const el = gl.domElement
    el.style.touchAction = "none"
    let dragId: number | null = null
    let lastX = 0
    let lastY = 0
    const down = (e: PointerEvent) => {
      dragId = e.pointerId
      lastX = e.clientX
      lastY = e.clientY
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== dragId) return
      const speed = e.pointerType === "touch" ? 0.008 : 0.006
      orbit.yaw -= (e.clientX - lastX) * speed
      orbit.pitch = THREE.MathUtils.clamp(orbit.pitch + (e.clientY - lastY) * 0.004, PITCH_MIN, PITCH_MAX)
      lastX = e.clientX
      lastY = e.clientY
      if (dragId !== null) el.style.cursor = "grabbing"
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== dragId) return
      dragId = null
      el.style.cursor = ""
    }
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      orbit.dist = THREE.MathUtils.clamp(orbit.dist + e.deltaY * 0.01, DIST_MIN, DIST_MAX)
    }
    el.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("pointercancel", up)
    el.addEventListener("wheel", wheel, { passive: false })
    return () => {
      el.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("pointercancel", up)
      el.removeEventListener("wheel", wheel)
    }
  }, [gl])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      keys.current[k] = true
      if (k === "e" && near.current) onOpen(near.current.type)
    }
    const up = (e: KeyboardEvent) => {
      keys.current[e.key.toLowerCase()] = false
    }
    window.addEventListener("keydown", down)
    window.addEventListener("keyup", up)
    return () => {
      window.removeEventListener("keydown", down)
      window.removeEventListener("keyup", up)
    }
  }, [onOpen])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const g = ref.current
    if (!g) return
    const k = keys.current

    let dx = 0
    let dz = 0
    if (k["w"] || k["arrowup"]) dz -= 1
    if (k["s"] || k["arrowdown"]) dz += 1
    if (k["a"] || k["arrowleft"]) dx -= 1
    if (k["d"] || k["arrowright"]) dx += 1

    dx += worldMove.x
    dz += worldMove.y

    // Left/right turns the avatar and the camera together; forward/back walks
    // along the current heading, so the view swings around the room as you walk.
    const turn = THREE.MathUtils.clamp(dx, -1, 1)
    const forward = THREE.MathUtils.clamp(-dz, -1, 1)
    if (turn) orbit.yaw -= turn * TURN_SPEED * dt

    const fx = -Math.sin(orbit.yaw)
    const fz = -Math.cos(orbit.yaw)
    if (forward) {
      g.position.x = THREE.MathUtils.clamp(g.position.x + fx * forward * SPEED * dt, -BOUND_X, BOUND_X)
      g.position.z = THREE.MathUtils.clamp(g.position.z + fz * forward * SPEED * dt, BOUND_Z_MIN, BOUND_Z_MAX)
    }
    const heading = Math.atan2(fx, fz)
    facing.current += (((heading - facing.current + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 10)
    g.rotation.y = facing.current

    const s = smooth.current
    const ease = Math.min(1, dt * 10)
    s.yaw += (orbit.yaw - s.yaw) * ease
    s.pitch += (orbit.pitch - s.pitch) * ease
    s.dist += (orbit.dist - s.dist) * ease

    lookTarget.set(g.position.x, 1.1, g.position.z)
    const horiz = Math.cos(s.pitch) * s.dist
    camTarget.set(
      lookTarget.x + Math.sin(s.yaw) * horiz,
      lookTarget.y + Math.sin(s.pitch) * s.dist,
      lookTarget.z + Math.cos(s.yaw) * horiz,
    )
    camera.position.lerp(camTarget, Math.min(1, dt * 8))
    camera.lookAt(lookTarget)

    // slice away everything on the camera's side of the avatar
    cutNormal.set(lookTarget.x - camera.position.x, 0, lookTarget.z - camera.position.z)
    if (cutNormal.lengthSq() > 1e-4) {
      cutNormal.normalize()
      cutPoint.copy(lookTarget).addScaledVector(cutNormal, -VIEW_CUT_MARGIN)
      VIEW_CUT.setFromNormalAndCoplanarPoint(cutNormal, cutPoint)
    }

    let closest: HotspotData | null = null
    let closestDist = 2.4
    for (const h of HOTSPOTS) {
      const d = Math.hypot(g.position.x - h.pos[0], g.position.z - h.pos[2])
      if (d < closestDist) {
        closestDist = d
        closest = h
      }
    }
    near.current = closest
    const id = closest ? closest.id : null
    if (id !== lastActive.current) {
      lastActive.current = id
      onActive(closest)
    }
  })

  return (
    <group ref={ref} position={[0, 0, 2.6]}>
      <mesh position={[0, 0.85, 0]}>
        <capsuleGeometry args={[0.32, 0.75, 4, 12]} />
        <meshStandardMaterial color={PINK} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.27, 20, 20]} />
        <meshStandardMaterial color="#E8B99A" />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <sphereGeometry args={[0.29, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#3A2A22" />
      </mesh>
    </group>
  )
}

/* ---------- Experience (inside Canvas) ---------- */
function Experience({
  onNear,
  onOpen,
}: {
  onNear: (h: HotspotData | null) => void
  onOpen: (t: HotspotType) => void
}) {
  const [activeId, setActiveId] = useState<string | null>(null)

  return (
    <>
      <color attach="background" args={[BG]} />

      <ambientLight color="#fff2e8" intensity={0.9} />
      <directionalLight color="#FFF6EC" intensity={0.9} position={[-4, 9, 6]} />
      <pointLight color="#FFD9EC" intensity={8} distance={14} decay={1.5} position={[0, 4.8, 0]} />

      <Suspense fallback={<Loader />}>
        <RoomModel />

        {HOTSPOTS.map((h) => (
          <Hotspot key={h.id} data={h} active={activeId === h.id} onOpen={onOpen} />
        ))}

        <Player
          onOpen={onOpen}
          onActive={(h) => {
            setActiveId(h ? h.id : null)
            onNear(h)
          }}
        />
      </Suspense>
    </>
  )
}

/* ---------- Public component ---------- */
export function SixteenScene({
  onNear,
  onOpen,
}: {
  onNear: (label: string | null) => void
  onOpen: (t: HotspotType) => void
}) {
  return (
    <Canvas
      className="fixed inset-0"
      dpr={[1, 2]}
      gl={{ localClippingEnabled: true }}
      camera={{ position: [0, 4.6, 9], fov: 55, near: 0.1, far: 100 }}
    >
      <Experience onNear={(h) => onNear(h ? h.label : null)} onOpen={onOpen} />
    </Canvas>
  )
}

useGLTF.preload(MODEL_URL, true)
