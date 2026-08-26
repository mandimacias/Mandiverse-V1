"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"

const MOODY = "#C4110C"
const MOODY_GLOW = "#E8241A"
const BG = "#2a1015"
const SPEED = 5.2

export type HotspotType = "playlist" | "quiz" | "blog" | "game"

type HotspotData = {
  id: string
  label: string
  type: HotspotType
  pos: [number, number, number]
}

const HOTSPOTS: HotspotData[] = [
  { id: "boombox", label: "Boombox", type: "playlist", pos: [-9, 0, -6] },
  { id: "wall", label: "Graffiti Wall", type: "quiz", pos: [9, 0, -8] },
  { id: "poster", label: "Torn Poster", type: "blog", pos: [-8, 0, 7] },
  { id: "arcade", label: "Arcade", type: "game", pos: [8, 0, 8] },
]

/* ---------- Ground ---------- */
function Ground() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas")
    c.width = 256
    c.height = 256
    const ctx = c.getContext("2d")!
    ctx.fillStyle = "#241016"
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = "rgba(196,17,12,0.14)"
    ctx.lineWidth = 2
    for (let i = 0; i < 256; i += 32) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, 256)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(256, i)
      ctx.stroke()
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(10, 10)
    return tex
  }, [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial map={texture} roughness={0.95} />
    </mesh>
  )
}

/* ---------- Skyline ---------- */
function Skyline() {
  const buildings = useMemo(() => {
    const arr: { pos: [number, number, number]; size: [number, number, number] }[] = []
    for (let i = 0; i < 22; i++) {
      const w = 3 + Math.random() * 5
      const h = 6 + Math.random() * 22
      const d = 3 + Math.random() * 5
      const angle = Math.random() * Math.PI * 2
      const rad = 32 + Math.random() * 14
      arr.push({
        pos: [Math.cos(angle) * rad, h / 2, Math.sin(angle) * rad],
        size: [w, h, d],
      })
    }
    return arr
  }, [])

  return (
    <group>
      {buildings.map((b, i) => (
        <mesh key={i} position={b.pos}>
          <boxGeometry args={b.size} />
          <meshBasicMaterial color="#140810" />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- Hotspot structures ---------- */
function Structure({ id }: { id: string }) {
  switch (id) {
    case "boombox":
      return (
        <group>
          <mesh position={[0, 0.7, 0]}>
            <boxGeometry args={[2.4, 1.4, 1]} />
            <meshStandardMaterial color="#1a1428" roughness={0.4} />
          </mesh>
          {[-0.7, 0.7].map((x) => (
            <mesh key={x} position={[x, 0.7, 0.51]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.4, 0.4, 0.2, 24]} />
              <meshStandardMaterial color={MOODY} emissive={MOODY} emissiveIntensity={0.4} />
            </mesh>
          ))}
        </group>
      )
    case "wall":
      return (
        <group>
          <mesh position={[0, 1.6, 0]}>
            <boxGeometry args={[4, 3.2, 0.4]} />
            <meshStandardMaterial color="#241018" />
          </mesh>
          <mesh position={[0, 1.8, 0.22]}>
            <planeGeometry args={[2.6, 1.6]} />
            <meshStandardMaterial color={MOODY} emissive={MOODY} emissiveIntensity={0.5} />
          </mesh>
        </group>
      )
    case "poster":
      return (
        <group>
          <mesh position={[0, 1.6, -0.08]}>
            <boxGeometry args={[1.8, 2.4, 0.12]} />
            <meshStandardMaterial color="#1a1428" />
          </mesh>
          <mesh position={[0, 1.6, 0]}>
            <planeGeometry args={[1.6, 2.2]} />
            <meshStandardMaterial color="#EDD9C8" />
          </mesh>
        </group>
      )
    case "arcade":
      return (
        <group>
          <mesh position={[0, 1.3, 0]}>
            <boxGeometry args={[1.4, 2.6, 1.2]} />
            <meshStandardMaterial color="#1a1428" />
          </mesh>
          <mesh position={[0, 1.9, 0.61]}>
            <planeGeometry args={[0.9, 0.7]} />
            <meshStandardMaterial color={MOODY_GLOW} emissive={MOODY_GLOW} emissiveIntensity={0.6} />
          </mesh>
        </group>
      )
    default:
      return null
  }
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
  const grp = useRef<THREE.Group>(null)
  const ringMat = useRef<THREE.MeshBasicMaterial>(null)

  useFrame(() => {
    if (grp.current) {
      const s = THREE.MathUtils.lerp(grp.current.scale.x, active ? 1.08 : 1, 0.15)
      grp.current.scale.setScalar(s)
    }
    if (ringMat.current) {
      ringMat.current.opacity = THREE.MathUtils.lerp(ringMat.current.opacity, active ? 0.9 : 0.4, 0.15)
    }
  })

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[data.pos[0], 0.02, data.pos[2]]}>
        <ringGeometry args={[1.1, 1.3, 48]} />
        <meshBasicMaterial ref={ringMat} color={MOODY_GLOW} transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>

      <group
        ref={grp}
        position={data.pos}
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
        <Structure id={data.id} />
      </group>

      <Html position={[data.pos[0], 3.3, data.pos[2]]} center distanceFactor={12} zIndexRange={[5, 0]}>
        <div
          style={{
            pointerEvents: "none",
            whiteSpace: "nowrap",
            fontFamily: "var(--font-unbounded), sans-serif",
            fontWeight: 700,
            fontSize: 13,
            padding: "6px 14px",
            borderRadius: 100,
            background: "rgba(0,0,0,0.5)",
            color: "#F5F2FF",
            border: `1px solid ${active ? MOODY_GLOW : "rgba(232,36,26,0.4)"}`,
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

    if (dx || dz) {
      const len = Math.hypot(dx, dz)
      dx /= len
      dz /= len
      g.position.x = THREE.MathUtils.clamp(g.position.x + dx * SPEED * dt, -18, 18)
      g.position.z = THREE.MathUtils.clamp(g.position.z + dz * SPEED * dt, -18, 18)
      const target = Math.atan2(dx, dz)
      facing.current += (((target - facing.current + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 10)
      g.rotation.y = facing.current
    }

    // camera follow
    camTarget.set(g.position.x, g.position.y + 4.2, g.position.z + 7.5)
    camera.position.lerp(camTarget, 0.08)
    camera.lookAt(g.position.x, g.position.y + 1.2, g.position.z)

    // proximity
    let closest: HotspotData | null = null
    let closestDist = 3.2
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
    <group ref={ref} position={[0, 0, 4]}>
      <mesh position={[0, 0.95, 0]}>
        <capsuleGeometry args={[0.4, 0.9, 4, 12]} />
        <meshStandardMaterial color={MOODY} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.7, 0]}>
        <sphereGeometry args={[0.32, 20, 20]} />
        <meshStandardMaterial color="#E8B99A" />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <sphereGeometry args={[0.34, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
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
      <fogExp2 attach="fog" args={[BG, 0.035]} />

      <ambientLight color="#553040" intensity={0.7} />
      <directionalLight color="#FF8A5E" intensity={0.9} position={[-10, 14, 6]} />

      <Ground />
      <Skyline />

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
    </>
  )
}

/* ---------- Public component ---------- */
export function MoodyScene({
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
      camera={{ position: [0, 4.2, 11.5], fov: 55, near: 0.1, far: 200 }}
    >
      <Experience onNear={(h) => onNear(h ? h.label : null)} onOpen={onOpen} />
    </Canvas>
  )
}
