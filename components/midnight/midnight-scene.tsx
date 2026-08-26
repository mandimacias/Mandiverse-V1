"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { worldMove } from "@/lib/world-controls"

const PURPLE = "#6C5CE7"
const PURPLE_L = "#B39CFF"
const BG = "#0A0818"
const SPEED = 4.6

const ROOM_W = 16
const ROOM_D = 12
const WALL_H = 6.5
const BOUND_X = ROOM_W / 2 - 0.6
const BOUND_Z_MIN = -ROOM_D / 2 + 0.6
const BOUND_Z_MAX = ROOM_D / 2 - 0.6

const TILE_COLORS = ["#FF2E8B", "#4CE0D2", "#B39CFF", "#FFD86B"]

export type HotspotType = "game" | "playlist" | "confessions" | "quiz"

type HotspotData = {
  id: string
  label: string
  type: HotspotType
  pos: [number, number, number]
  colorHex: string
}

const HOTSPOTS: HotspotData[] = [
  { id: "dancefloor", label: "Dance Floor", type: "game", pos: [-2, 0, 2], colorHex: "#FF2E8B" },
  { id: "djbooth", label: "DJ Booth", type: "playlist", pos: [0, 0, -4.6], colorHex: "#B39CFF" },
  { id: "papwall", label: "Paparazzi Wall", type: "confessions", pos: [-6.6, 0, 1.0], colorHex: "#4CE0D2" },
  { id: "viprope", label: "VIP Rope", type: "quiz", pos: [5.0, 0, 2.6], colorHex: "#D4AF37" },
]

/* ---------- Grid floor ---------- */
function Floor() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas")
    c.width = 256
    c.height = 256
    const ctx = c.getContext("2d")!
    ctx.fillStyle = "#100D24"
    ctx.fillRect(0, 0, 256, 256)
    ctx.strokeStyle = "rgba(108,92,231,0.25)"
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
    tex.repeat.set(8, 6)
    return tex
  }, [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[ROOM_W, ROOM_D]} />
      <meshStandardMaterial map={texture} roughness={0.3} metalness={0.4} />
    </mesh>
  )
}

/* ---------- Dance-floor light tiles (pulse) ---------- */
function DanceTiles() {
  const mats = useRef<THREE.MeshStandardMaterial[]>([])
  const tiles = useMemo(() => {
    const arr: { pos: [number, number, number]; color: string }[] = []
    for (let x = -1; x <= 1; x++) {
      for (let z = -1; z <= 1; z++) {
        arr.push({ pos: [-2 + x * 0.95, 0.015, 2 + z * 0.95], color: TILE_COLORS[(x + z + 2) % 4] })
      }
    }
    return arr
  }, [])

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    mats.current.forEach((m, i) => {
      if (m) m.emissiveIntensity = 0.35 + Math.sin(t * 2 + i) * 0.25
    })
  })

  return (
    <group>
      {tiles.map((tile, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={tile.pos}>
          <planeGeometry args={[0.85, 0.85]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) mats.current[i] = m
            }}
            color={tile.color}
            emissive={tile.color}
            emissiveIntensity={0.5}
          />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- Disco ball + rotating lights ---------- */
function Disco() {
  const ball = useRef<THREE.Mesh>(null)
  const lights = useRef<THREE.PointLight[]>([])

  const mirrorTex = useMemo(() => {
    const c = document.createElement("canvas")
    c.width = 128
    c.height = 128
    const ctx = c.getContext("2d")!
    ctx.fillStyle = "#C9C9E8"
    ctx.fillRect(0, 0, 128, 128)
    ctx.strokeStyle = "rgba(20,16,42,0.6)"
    ctx.lineWidth = 3
    for (let i = 0; i <= 128; i += 16) {
      ctx.beginPath()
      ctx.moveTo(i, 0)
      ctx.lineTo(i, 128)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i)
      ctx.lineTo(128, i)
      ctx.stroke()
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(3, 3)
    return tex
  }, [])

  const lightColors = ["#FF2E8B", "#4CE0D2", "#FFD86B", "#B39CFF"]

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime()
    if (ball.current) ball.current.rotation.y = t * 0.6
    lights.current.forEach((l, i) => {
      if (!l) return
      const angle = t * 0.7 + i * (Math.PI / 2)
      l.position.set(Math.cos(angle) * 3, 1.4 + Math.sin(t + i) * 0.4, -1.5 + Math.sin(angle) * 3)
    })
  })

  return (
    <group>
      {/* cable */}
      <mesh position={[0, 5.5, -1.5]}>
        <cylinderGeometry args={[0.02, 0.02, 1.8, 6]} />
        <meshStandardMaterial color="#222222" />
      </mesh>
      {/* ball */}
      <mesh ref={ball} position={[0, 4.6, -1.5]}>
        <sphereGeometry args={[0.9, 24, 24]} />
        <meshStandardMaterial map={mirrorTex} metalness={0.9} roughness={0.15} />
      </mesh>
      {lightColors.map((c, i) => (
        <pointLight
          key={c}
          ref={(l) => {
            if (l) lights.current[i] = l
          }}
          color={c}
          intensity={1.4}
          distance={9}
          position={[Math.cos(i) * 2, 1.5, -1.5 + Math.sin(i) * 2]}
        />
      ))}
    </group>
  )
}

/* ---------- Room (walls, trim, DJ booth, paparazzi wall, VIP rope) ---------- */
function stepRepeatTexture() {
  const c = document.createElement("canvas")
  c.width = 256
  c.height = 256
  const ctx = c.getContext("2d")!
  ctx.fillStyle = "#1E1840"
  ctx.fillRect(0, 0, 256, 256)
  ctx.font = "700 16px Unbounded, sans-serif"
  ctx.fillStyle = "rgba(179,156,255,0.4)"
  for (let y = 0; y < 256; y += 40) for (let x = 0; x < 256; x += 90) ctx.fillText("MANDIVERSE", x, y)
  const tex = new THREE.CanvasTexture(c)
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(2, 1.5)
  return tex
}

function Room() {
  const papTex = useMemo(stepRepeatTexture, [])

  return (
    <group>
      <Floor />
      <DanceTiles />
      <Disco />

      {/* Back wall */}
      <mesh position={[0, WALL_H / 2, -ROOM_D / 2]}>
        <planeGeometry args={[ROOM_W, WALL_H]} />
        <meshStandardMaterial color="#14102A" roughness={0.9} />
      </mesh>
      {/* Left wall */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-ROOM_W / 2, WALL_H / 2, 0]}>
        <planeGeometry args={[ROOM_D, WALL_H]} />
        <meshStandardMaterial color="#14102A" roughness={0.9} />
      </mesh>

      {/* Neon trim */}
      <mesh position={[0, 0.3, -ROOM_D / 2 + 0.01]}>
        <planeGeometry args={[ROOM_W, 0.15]} />
        <meshBasicMaterial color="#FF2E8B" />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-ROOM_W / 2 + 0.01, 0.3, 0]}>
        <planeGeometry args={[ROOM_D, 0.15]} />
        <meshBasicMaterial color="#4CE0D2" />
      </mesh>

      {/* DJ Booth */}
      <group position={[0, 0, -4.6]}>
        <mesh position={[0, 0.25, 0]}>
          <boxGeometry args={[3.2, 0.5, 1.4]} />
          <meshStandardMaterial color="#1E1840" />
        </mesh>
        <mesh position={[0, 0.9, 0]}>
          <boxGeometry args={[2.6, 0.8, 0.8]} />
          <meshStandardMaterial color="#2A2358" emissive="#4536D6" emissiveIntensity={0.25} />
        </mesh>
        {[-0.6, 0.6].map((x) => (
          <mesh key={x} position={[x, 1.32, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.05, 20]} />
            <meshStandardMaterial color={PURPLE_L} emissive={PURPLE_L} emissiveIntensity={0.4} />
          </mesh>
        ))}
        {[-1.7, 1.7].map((x) => (
          <mesh key={x} position={[x, 0.8, 0]}>
            <boxGeometry args={[0.5, 1.6, 0.5]} />
            <meshStandardMaterial color="#111022" />
          </mesh>
        ))}
      </group>

      {/* Paparazzi wall (on left wall) */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-ROOM_W / 2 + 0.02, 1.6, 1.0]}>
        <planeGeometry args={[3.4, 2.6]} />
        <meshStandardMaterial map={papTex} />
      </mesh>
      {[0.8, -0.8].map((z) => (
        <mesh key={z} position={[-ROOM_W / 2 + 0.6, 2.6, 1.0 + z]}>
          <sphereGeometry args={[0.08, 10, 10]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.6} />
        </mesh>
      ))}

      {/* VIP rope */}
      <group position={[5.0, 0, 2.6]}>
        {[-0.8, 0.8].map((x) => (
          <group key={x}>
            <mesh position={[x, 0.5, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 1.0, 12]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.7} roughness={0.3} />
            </mesh>
            <mesh position={[x, 1.02, 0]}>
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshStandardMaterial color="#D4AF37" metalness={0.7} />
            </mesh>
          </group>
        ))}
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0.85, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 1.5, 8]} />
          <meshStandardMaterial color="#FF2E8B" />
        </mesh>
      </group>
    </group>
  )
}

/* ---------- Hotspot (ring + floating label) ---------- */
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
      ringMat.current.opacity = THREE.MathUtils.lerp(ringMat.current.opacity, active ? 0.95 : 0.5, 0.15)
    }
  })

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[data.pos[0], 0.02, data.pos[2]]}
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
        <ringGeometry args={[1.0, 1.2, 48]} />
        <meshBasicMaterial ref={ringMat} color={data.colorHex} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>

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
            background: "rgba(0,0,0,0.6)",
            color: "#F0EEFF",
            border: `1px solid ${active ? data.colorHex : "rgba(108,92,231,0.5)"}`,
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

    camTarget.set(g.position.x, g.position.y + 3.8, g.position.z + 6.6)
    camera.position.lerp(camTarget, 0.08)
    camera.lookAt(g.position.x, g.position.y + 1.1, g.position.z)

    let closest: HotspotData | null = null
    let closestDist = 2.8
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
    <group ref={ref} position={[0, 0, 4.2]}>
      <mesh position={[0, 0.85, 0]}>
        <capsuleGeometry args={[0.32, 0.75, 4, 12]} />
        <meshStandardMaterial color={PURPLE} emissive="#2A1E80" emissiveIntensity={0.2} roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.27, 20, 20]} />
        <meshStandardMaterial color="#E8B99A" />
      </mesh>
      <mesh position={[0, 1.56, 0]}>
        <sphereGeometry args={[0.29, 20, 20, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial color="#2A1E3A" />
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
      <fogExp2 attach="fog" args={[BG, 0.05]} />

      <ambientLight color="#4536D6" intensity={0.35} />
      <pointLight color={PURPLE_L} intensity={0.8} distance={14} position={[0, 5, 0]} />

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
export function MidnightScene({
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
