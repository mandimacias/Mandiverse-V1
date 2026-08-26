"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { worldMove } from "@/lib/world-controls"

const PINK = "#FF2E8B"
const PINK_D = "#C10A63"
const BG = "#F7E4EC"
const SPEED = 4.6

const ROOM_W = 15
const ROOM_D = 11
const WALL_H = 6
const BOUND_X = ROOM_W / 2 - 0.6
const BOUND_Z_MIN = -ROOM_D / 2 + 0.6
const BOUND_Z_MAX = ROOM_D / 2 - 0.6

export type HotspotType = "advice" | "playlist" | "quiz" | "game"

type HotspotData = {
  id: string
  label: string
  type: HotspotType
  pos: [number, number, number]
}

const HOTSPOTS: HotspotData[] = [
  { id: "newspaper", label: "Newspaper", type: "advice", pos: [3.6, 0, -2.8] },
  { id: "jukebox", label: "Jukebox", type: "playlist", pos: [6.0, 0, 1.5] },
  { id: "fortune", label: "Fortune Machine", type: "game", pos: [-6.0, 0, 1.6] },
  { id: "mirror", label: "Heart Mirror", type: "quiz", pos: [-2.4, 0, -4.6] },
]

/* ---------- Checkered diner floor ---------- */
function Floor() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas")
    c.width = 256
    c.height = 256
    const ctx = c.getContext("2d")!
    const n = 8
    const s = 256 / n
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        ctx.fillStyle = (x + y) % 2 === 0 ? "#1A1418" : "#F5EDF0"
        ctx.fillRect(x * s, y * s, s, s)
      }
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(5, 4)
    return tex
  }, [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[ROOM_W, ROOM_D]} />
      <meshStandardMaterial map={texture} roughness={0.5} />
    </mesh>
  )
}

/* ---------- Dusk window texture ---------- */
function windowTexture() {
  const c = document.createElement("canvas")
  c.width = 256
  c.height = 256
  const ctx = c.getContext("2d")!
  const g = ctx.createLinearGradient(0, 0, 0, 256)
  g.addColorStop(0, "#FFB3D1")
  g.addColorStop(0.5, "#D98FE0")
  g.addColorStop(1, "#8F6FD1")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  ctx.strokeStyle = "rgba(255,255,255,0.85)"
  ctx.lineWidth = 6
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(256, i)
    ctx.stroke()
  }
  return new THREE.CanvasTexture(c)
}

/* ---------- Neon sign texture ---------- */
function neonTexture() {
  const c = document.createElement("canvas")
  c.width = 512
  c.height = 160
  const ctx = c.getContext("2d")!
  ctx.clearRect(0, 0, 512, 160)
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  ctx.font = "900 54px Unbounded, sans-serif"
  ctx.shadowColor = "#FF2E8B"
  ctx.shadowBlur = 24
  ctx.fillStyle = "#FF6FB5"
  ctx.fillText("LOVESICK", 256, 60)
  ctx.font = "700 22px Unbounded, sans-serif"
  ctx.shadowColor = "#7FF0E0"
  ctx.shadowBlur = 16
  ctx.fillStyle = "#7FF0E0"
  ctx.fillText("D I N E R", 256, 110)
  return new THREE.CanvasTexture(c)
}

/* ---------- Room (walls, trim, window, neon, furniture) ---------- */
function Room() {
  const winTex = useMemo(windowTexture, [])
  const neonTex = useMemo(neonTexture, [])

  return (
    <group>
      <Floor />

      {/* Back wall */}
      <mesh position={[0, WALL_H / 2, -ROOM_D / 2]}>
        <planeGeometry args={[ROOM_W, WALL_H]} />
        <meshStandardMaterial color="#BFE8DE" roughness={0.9} />
      </mesh>
      {/* Left wall */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-ROOM_W / 2, WALL_H / 2, 0]}>
        <planeGeometry args={[ROOM_D, WALL_H]} />
        <meshStandardMaterial color="#BFE8DE" roughness={0.9} />
      </mesh>

      {/* Pink trim stripes */}
      <mesh position={[0, WALL_H - 0.6, -ROOM_D / 2 + 0.01]}>
        <planeGeometry args={[ROOM_W, 0.3]} />
        <meshStandardMaterial color={PINK} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-ROOM_W / 2 + 0.01, WALL_H - 0.6, 0]}>
        <planeGeometry args={[ROOM_D, 0.3]} />
        <meshStandardMaterial color={PINK} />
      </mesh>

      {/* Dusk window on left wall */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-ROOM_W / 2 + 0.02, 3.4, 2.6]}>
        <planeGeometry args={[3, 2.2]} />
        <meshStandardMaterial map={winTex} emissive="#ffffff" emissiveIntensity={0.2} />
      </mesh>

      {/* Neon sign on back wall */}
      <mesh position={[0, 4.4, -ROOM_D / 2 + 0.02]}>
        <planeGeometry args={[4.6, 1.4]} />
        <meshBasicMaterial map={neonTex} transparent />
      </mesh>

      {/* Booth (back-left corner) */}
      <group position={[-5.6, 0, -3.4]}>
        <mesh position={[0, 0.9, -1.3]}>
          <boxGeometry args={[2.6, 1.2, 0.25]} />
          <meshStandardMaterial color="#C41E4A" />
        </mesh>
        <mesh position={[0, 0.45, -0.7]}>
          <boxGeometry args={[2.6, 0.3, 1.1]} />
          <meshStandardMaterial color="#C41E4A" />
        </mesh>
        <mesh position={[0, 0.3, 0.5]}>
          <cylinderGeometry args={[0.55, 0.45, 0.6, 16]} />
          <meshStandardMaterial color="#F3F3F3" />
        </mesh>
      </group>

      {/* Counter with stools (back-right) */}
      <group position={[3.6, 0, -3.2]}>
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[4.4, 0.9, 1.1]} />
          <meshStandardMaterial color="#F3F3F3" metalness={0.3} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.94, 0]}>
          <boxGeometry args={[4.6, 0.08, 1.2]} />
          <meshStandardMaterial color="#FF6FB5" />
        </mesh>
        {[-1.6, -0.5, 0.6, 1.6].map((x) => (
          <mesh key={x} position={[x, 0.28, 1.0]}>
            <cylinderGeometry args={[0.28, 0.22, 0.55, 16]} />
            <meshStandardMaterial color={PINK} />
          </mesh>
        ))}
      </group>

      {/* Milkshakes on the counter */}
      {[2.3, 4.9].map((x) => (
        <mesh key={x} position={[x, 1.1, -3.4]}>
          <cylinderGeometry args={[0.14, 0.1, 0.3, 12]} />
          <meshStandardMaterial color="#FFE0EE" transparent opacity={0.85} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- Hotspot structures ---------- */
function Structure({ id }: { id: string }) {
  if (id === "newspaper") {
    return (
      <mesh position={[0, 0.98, 0]}>
        <boxGeometry args={[0.5, 0.04, 0.35]} />
        <meshStandardMaterial color="#FBF3E8" />
      </mesh>
    )
  }
  if (id === "jukebox") {
    return (
      <group>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[1.0, 1.8, 0.7]} />
          <meshStandardMaterial color="#7A2E5C" />
        </mesh>
        <mesh position={[0, 1.8, 0]}>
          <sphereGeometry args={[0.5, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#FF6FB5" emissive="#FF2E8B" emissiveIntensity={0.4} />
        </mesh>
        {[-0.3, 0, 0.3].map((x) => (
          <mesh key={x} position={[x, 0.9, 0.36]}>
            <boxGeometry args={[0.08, 1.2, 0.05]} />
            <meshStandardMaterial color="#7FF0E0" emissive="#7FF0E0" emissiveIntensity={0.5} />
          </mesh>
        ))}
      </group>
    )
  }
  if (id === "fortune") {
    return (
      <group>
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[1.0, 1.6, 0.9]} />
          <meshStandardMaterial color="#3A1A2A" />
        </mesh>
        <mesh position={[0, 1.85, 0]}>
          <sphereGeometry args={[0.4, 16, 16]} />
          <meshStandardMaterial color="#FFE0EE" transparent opacity={0.7} />
        </mesh>
        <mesh position={[0, 2.3, 0]}>
          <coneGeometry args={[0.12, 0.3, 5]} />
          <meshStandardMaterial color="#FFD86B" emissive="#FFD86B" emissiveIntensity={0.5} />
        </mesh>
      </group>
    )
  }
  // heart mirror
  return (
    <group>
      <mesh position={[0, 2.0, 0]}>
        <torusGeometry args={[0.55, 0.09, 12, 32]} />
        <meshStandardMaterial color="#FF6FB5" metalness={0.4} />
      </mesh>
      <mesh position={[0, 2.0, 0.05]}>
        <circleGeometry args={[0.46, 32]} />
        <meshStandardMaterial color="#E8F5F2" metalness={0.6} roughness={0.1} />
      </mesh>
    </group>
  )
}

/* ---------- Hotspot (ring + structure + floating label) ---------- */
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
      const s = THREE.MathUtils.lerp(grp.current.scale.x, active ? 1.1 : 1, 0.15)
      grp.current.scale.setScalar(s)
    }
    if (ringMat.current) {
      ringMat.current.opacity = THREE.MathUtils.lerp(ringMat.current.opacity, active ? 0.9 : 0.4, 0.15)
    }
  })

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[data.pos[0], 0.02, data.pos[2]]}>
        <ringGeometry args={[1.0, 1.2, 48]} />
        <meshBasicMaterial ref={ringMat} color={PINK} transparent opacity={0.4} side={THREE.DoubleSide} />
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

      <Html position={[data.pos[0], 2.9, data.pos[2]]} center distanceFactor={10} zIndexRange={[5, 0]}>
        <div
          style={{
            pointerEvents: "none",
            whiteSpace: "nowrap",
            fontFamily: "var(--font-unbounded), sans-serif",
            fontWeight: 700,
            fontSize: 12,
            padding: "6px 14px",
            borderRadius: 100,
            background: "rgba(255,255,255,0.8)",
            color: "#3A1A2A",
            border: `1px solid ${active ? PINK : "rgba(255,46,139,0.4)"}`,
            transition: "border-color .2s ease",
          }}
        >
          {data.label}
        </div>
      </Html>
    </group>
  )
}

/* ---------- Player ---------- */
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

    camTarget.set(g.position.x, g.position.y + 3.6, g.position.z + 6.2)
    camera.position.lerp(camTarget, 0.08)
    camera.lookAt(g.position.x, g.position.y + 1.1, g.position.z)

    let closest: HotspotData | null = null
    let closestDist = 2.6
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
    <group ref={ref} position={[0, 0, 3.2]}>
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

/* ---------- Experience ---------- */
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
      <fog attach="fog" args={[BG, 14, 26]} />

      <ambientLight color="#ffe6f0" intensity={0.95} />
      <directionalLight color="#FFD9EC" intensity={0.7} position={[-6, 8, 4]} />
      <pointLight color="#FF6FB5" intensity={0.7} distance={12} position={[0, 3.5, -4]} />

      <Room />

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
export function LovesickScene({
  onNear,
  onOpen,
}: {
  onNear: (label: string | null) => void
  onOpen: (t: HotspotType) => void
}) {
  return (
    <Canvas className="fixed inset-0" dpr={[1, 2]} camera={{ position: [0, 5, 10], fov: 55, near: 0.1, far: 200 }}>
      <Experience onNear={(h) => onNear(h ? h.label : null)} onOpen={onOpen} />
    </Canvas>
  )
}
