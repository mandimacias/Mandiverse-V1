"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Html, useGLTF, useProgress } from "@react-three/drei"
import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { worldMove } from "@/lib/world-controls"

const PINK = "#FF8FD4"
const BG = "#F3D9CB"
const SPEED = 4.6
const MODEL_URL = "/models/room-web-light.glb"

// The model's floor spans x 0..14, z -11..0 with its surface at y≈0.13.
// Shift it so the room is centered on the origin and the floor sits at y=0.
const MODEL_OFFSET: [number, number, number] = [-7, -0.13, 5.5]

// The room shell is one double-sided mesh; cut away its front wall and ceiling
// so the follow camera can see into the room like a dollhouse.
const CUTAWAY = [new THREE.Plane(new THREE.Vector3(0, 0, -1), 5.2), new THREE.Plane(new THREE.Vector3(0, -1, 0), 5.3)]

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
    const info: string[] = []
    scene.traverse((o) => {
      const l = o as THREE.Light
      if (l.isLight) info.push(`light ${o.type} ${o.name} i=${l.intensity} c=${l.color.getHexString()}`)
      const m = o as THREE.Mesh
      if (m.isMesh && ["body", "Floor", "gm", "Bulb", "LED"].includes(o.name)) {
        const mat = m.material as THREE.MeshStandardMaterial
        info.push(
          `mesh ${o.name} type=${mat.type} map=${!!mat.map} emap=${!!mat.emissiveMap} same=${mat.map === mat.emissiveMap} em=${mat.emissive?.getHexString()} ei=${mat.emissiveIntensity}`,
        )
      }
    })
    let total = 0
    let withEmap = 0
    let whiteEm = 0
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh) return
      const mat = m.material as THREE.MeshStandardMaterial
      total++
      if (mat.emissiveMap) withEmap++
      if (mat.emissive?.getHexString() === "ffffff") whiteEm++
    })
    info.push(`total=${total} withEmap=${withEmap} whiteEm=${whiteEm}`)
    const body = scene.getObjectByName("body") as THREE.Mesh | undefined
    if (body) {
      const mat = body.material as THREE.MeshStandardMaterial
      mat.clippingPlanes = CUTAWAY
      mat.needsUpdate = true
    }
    console.log("[v0] room:", info.join(" || "))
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
  const { camera } = useThree()
  const ref = useRef<THREE.Group>(null)
  const keys = useRef<Record<string, boolean>>({})
  const facing = useRef(0)
  const near = useRef<HotspotData | null>(null)
  const lastActive = useRef<string | null>(null)
  const camTarget = useMemo(() => new THREE.Vector3(), [])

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

    if (dx || dz) {
      const len = Math.hypot(dx, dz)
      dx /= len
      dz /= len
      g.position.x = THREE.MathUtils.clamp(g.position.x + dx * SPEED * dt, -BOUND_X, BOUND_X)
      g.position.z = THREE.MathUtils.clamp(g.position.z + dz * SPEED * dt, BOUND_Z_MIN, BOUND_Z_MAX)
      const target = Math.atan2(dx, dz)
      facing.current += (((target - facing.current + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 10)
      g.rotation.y = facing.current
    }

    // camera follows from the open (cut-away) front, staying between the side walls
    camTarget.set(
      THREE.MathUtils.clamp(g.position.x, -5.8, 5.8),
      4.6,
      THREE.MathUtils.clamp(g.position.z + 6, 1.5, 9),
    )
    camera.position.lerp(camTarget, 0.08)
    camera.lookAt(g.position.x, g.position.y + 1.0, g.position.z - 1)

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
