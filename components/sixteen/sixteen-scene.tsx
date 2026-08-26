"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { worldMove } from "@/lib/world-controls"

const PINK = "#FF8FD4"
const PINK_D = "#E656B0"
const BG = "#F3D9CB"
const SPEED = 4.6

const ROOM_W = 14
const ROOM_D = 11
const WALL_H = 6
const BOUND_X = ROOM_W / 2 - 0.6
const BOUND_Z_MIN = -ROOM_D / 2 + 0.6
const BOUND_Z_MAX = ROOM_D / 2 - 0.6

export type HotspotType = "diary" | "playlist" | "quiz" | "game"

type HotspotData = {
  id: string
  label: string
  type: HotspotType
  pos: [number, number, number]
}

const HOTSPOTS: HotspotData[] = [
  { id: "diary", label: "Diary", type: "diary", pos: [-6.1, 0, -0.6] },
  { id: "teddy", label: "Teddy Bear", type: "game", pos: [-3.6, 0, -1.0] },
  { id: "speaker", label: "Speaker", type: "playlist", pos: [4.2, 0, 0.8] },
  { id: "poster", label: "Poster", type: "quiz", pos: [-0.6, 0, -4.6] },
]

/* ---------- Floor (warm wood) ---------- */
function Floor() {
  const texture = useMemo(() => {
    const c = document.createElement("canvas")
    c.width = 256
    c.height = 256
    const ctx = c.getContext("2d")!
    ctx.fillStyle = "#C9A57C"
    ctx.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 10; i++) {
      ctx.fillStyle = `rgba(150,110,70,${0.06 + Math.random() * 0.06})`
      ctx.fillRect(0, i * 25.6, 256, 3)
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(6, 5)
    return tex
  }, [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[ROOM_W, ROOM_D]} />
      <meshStandardMaterial map={texture} roughness={0.85} />
    </mesh>
  )
}

/* ---------- Window texture on the left wall ---------- */
function windowTexture() {
  const c = document.createElement("canvas")
  c.width = 256
  c.height = 256
  const ctx = c.getContext("2d")!
  const sky = ctx.createLinearGradient(0, 0, 0, 256)
  sky.addColorStop(0, "#BFE3F0")
  sky.addColorStop(1, "#F6D9E6")
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 256, 256)
  // soft clouds
  ctx.fillStyle = "rgba(255,255,255,0.75)"
  ctx.beginPath()
  ctx.ellipse(80, 90, 46, 24, 0, 0, Math.PI * 2)
  ctx.ellipse(170, 150, 54, 28, 0, 0, Math.PI * 2)
  ctx.fill()
  // muntins
  ctx.strokeStyle = "rgba(255,255,255,0.95)"
  ctx.lineWidth = 8
  for (let i = 0; i <= 256; i += 64) {
    ctx.beginPath()
    ctx.moveTo(0, i)
    ctx.lineTo(256, i)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, 256)
    ctx.stroke()
  }
  return new THREE.CanvasTexture(c)
}

/* ---------- Poster texture (original fictional pop-art) ---------- */
function posterTexture(title: string, sub: string, bg: string, accent: string) {
  const c = document.createElement("canvas")
  c.width = 320
  c.height = 440
  const ctx = c.getContext("2d")!
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 320, 440)
  ctx.fillStyle = accent
  for (let i = 0; i < 8; i++) ctx.fillRect(0, i * 55, 320, 26)
  ctx.globalCompositeOperation = "destination-over"
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 320, 440)
  ctx.globalCompositeOperation = "source-over"
  // abstract silhouette (not a real person)
  ctx.fillStyle = "rgba(255,255,255,0.92)"
  ctx.beginPath()
  ctx.ellipse(160, 190, 70, 90, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = accent
  ctx.beginPath()
  ctx.ellipse(160, 150, 55, 40, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.font = "900 34px Unbounded, sans-serif"
  ctx.fillStyle = "#fff"
  ctx.textAlign = "center"
  ctx.fillText(title, 160, 360)
  ctx.font = "600 14px sans-serif"
  ctx.fillStyle = accent
  ctx.fillText(sub, 160, 390)
  return new THREE.CanvasTexture(c)
}

const POSTER_DEFS = [
  { title: "STARLIGHT", sub: "DREAM TOUR", bg: "#C77DB0", accent: "#FFFFFF", x: -4.2 },
  { title: "PINK RIOT", sub: "BUBBLEGUM EP", bg: "#1A1418", accent: "#FF8FD4", x: -0.6 },
  { title: "SUGAR RUSH", sub: "GIMME MORE", bg: "#7A2E5C", accent: "#FFD1E8", x: 3.2 },
]

/* ---------- Room (floor, rugs, walls, window, posters, furniture) ---------- */
function Room() {
  const winTex = useMemo(() => windowTexture(), [])
  const posters = useMemo(
    () => POSTER_DEFS.map((p) => ({ ...p, tex: posterTexture(p.title, p.sub, p.bg, p.accent) })),
    [],
  )

  return (
    <group>
      <Floor />

      {/* Rugs */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.2, 0.01, 2.6]}>
        <planeGeometry args={[5, 3.4]} />
        <meshStandardMaterial color="#EDE3D0" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[4.4, 0.01, 2.8]}>
        <planeGeometry args={[2.6, 2.2]} />
        <meshStandardMaterial color="#FBF3F6" roughness={0.95} />
      </mesh>

      {/* Walls */}
      <mesh position={[0, WALL_H / 2, -ROOM_D / 2]}>
        <planeGeometry args={[ROOM_W, WALL_H]} />
        <meshStandardMaterial color="#E8B8A0" roughness={0.95} />
      </mesh>
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-ROOM_W / 2, WALL_H / 2, 0]}>
        <planeGeometry args={[ROOM_D, WALL_H]} />
        <meshStandardMaterial color="#E8B8A0" roughness={0.95} />
      </mesh>

      {/* Window on left wall */}
      <mesh rotation={[0, Math.PI / 2, 0]} position={[-ROOM_W / 2 + 0.02, 3.4, -1.8]}>
        <planeGeometry args={[2.6, 2.2]} />
        <meshStandardMaterial map={winTex} emissive="#ffffff" emissiveIntensity={0.15} />
      </mesh>

      {/* Wall posters */}
      {posters.map((p) => (
        <mesh key={p.title} position={[p.x, 3.4, -ROOM_D / 2 + 0.02]}>
          <planeGeometry args={[1.7, 2.3]} />
          <meshStandardMaterial map={p.tex} />
        </mesh>
      ))}

      {/* Bed */}
      <group position={[-4.4, 0, -2.6]}>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[3.2, 0.5, 4.4]} />
          <meshStandardMaterial color="#F3E7DE" />
        </mesh>
        <mesh position={[0, 0.62, 0]}>
          <boxGeometry args={[3, 0.35, 4.2]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0, 0.82, 0.5]}>
          <boxGeometry args={[3, 0.15, 2.6]} />
          <meshStandardMaterial color={PINK} />
        </mesh>
        <mesh position={[-0.7, 0.9, -1.6]}>
          <boxGeometry args={[1.3, 0.28, 0.8]} />
          <meshStandardMaterial color="#FFFFFF" />
        </mesh>
        <mesh position={[0.7, 0.9, -1.6]}>
          <boxGeometry args={[1.3, 0.28, 0.8]} />
          <meshStandardMaterial color="#FFE0F0" />
        </mesh>
      </group>

      {/* Plush pile on the bed */}
      <Plushies />

      {/* Nightstand */}
      <mesh position={[-6.1, 0.45, -0.6]}>
        <boxGeometry args={[0.9, 0.9, 0.7]} />
        <meshStandardMaterial color="#D9C3AC" />
      </mesh>
    </group>
  )
}

function Plushies() {
  const plush = useMemo(() => {
    const colors = ["#FFFFFF", "#F7C9DC", "#2A2A2A", "#D8B48A", "#FFD9E8"]
    return Array.from({ length: 6 }, (_, i) => ({
      r: 0.22 + Math.random() * 0.08,
      color: colors[i % colors.length],
      pos: [-4.4 - 0.9 + Math.random() * 1.8, 1.05 + Math.random() * 0.1, -3.6 + Math.random() * 0.8] as [
        number,
        number,
        number,
      ],
    }))
  }, [])
  return (
    <group>
      {plush.map((p, i) => (
        <mesh key={i} position={p.pos}>
          <sphereGeometry args={[p.r, 12, 12]} />
          <meshStandardMaterial color={p.color} />
        </mesh>
      ))}
    </group>
  )
}

/* ---------- Hotspot structures ---------- */
function Structure({ id }: { id: string }) {
  switch (id) {
    case "diary":
      return (
        <mesh position={[0, 0.94, 0]}>
          <boxGeometry args={[0.4, 0.08, 0.3]} />
          <meshStandardMaterial color="#C77DB0" />
        </mesh>
      )
    case "teddy":
      return (
        <group>
          <mesh position={[0, 1.0, 0]}>
            <sphereGeometry args={[0.32, 16, 16]} />
            <meshStandardMaterial color="#D8B48A" />
          </mesh>
          <mesh position={[0, 1.34, 0]}>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#D8B48A" />
          </mesh>
          {[-0.14, 0.14].map((x) => (
            <mesh key={x} position={[x, 1.46, 0]}>
              <sphereGeometry args={[0.07, 12, 12]} />
              <meshStandardMaterial color="#C49A6C" />
            </mesh>
          ))}
        </group>
      )
    case "speaker":
      return (
        <group>
          <mesh position={[0, 0.45, 0]}>
            <cylinderGeometry args={[0.32, 0.32, 0.9, 20]} />
            <meshStandardMaterial color="#FFFFFF" />
          </mesh>
          <mesh position={[0, 0.65, 0.3]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.13, 0.03, 8, 20]} />
            <meshStandardMaterial color={PINK} emissive={PINK} emissiveIntensity={0.4} />
          </mesh>
          {/* workout mat + dumbbells nearby */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.0, 0.02, 0.4]}>
            <planeGeometry args={[1.2, 2.2]} />
            <meshStandardMaterial color="#C9A6E0" />
          </mesh>
          {[
            [0.6, 0.15],
            [1.4, 0.15],
          ].map(([x, y], i) => (
            <mesh key={i} position={[x, y, 1.0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.06, 0.06, 0.5, 10]} />
              <meshStandardMaterial color="#3A2734" />
            </mesh>
          ))}
        </group>
      )
    case "poster":
      // the quiz poster lives on the back wall; hotspot is an invisible target
      return (
        <mesh position={[0, 1.6, -0.02]} visible={false}>
          <boxGeometry args={[1.4, 2, 0.2]} />
          <meshBasicMaterial />
        </mesh>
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
            background: "rgba(255,255,255,0.78)",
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

    // camera follow
    camTarget.set(g.position.x, g.position.y + 3.6, g.position.z + 6.2)
    camera.position.lerp(camTarget, 0.08)
    camera.lookAt(g.position.x, g.position.y + 1.1, g.position.z)

    // proximity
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
      <fog attach="fog" args={[BG, 14, 26]} />

      <ambientLight color="#fff2e8" intensity={0.95} />
      <directionalLight color="#FFF6EC" intensity={0.8} position={[-6, 8, 4]} />
      <pointLight color="#FFD9EC" intensity={0.6} distance={10} position={[-4.4, 3, -2.6]} />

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
export function SixteenScene({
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
