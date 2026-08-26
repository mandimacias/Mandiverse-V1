"use client"

import { useMemo, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Html } from "@react-three/drei"
import * as THREE from "three"
import { PERSONAS, type Persona } from "@/lib/personas"

const REDUCE_MOTION =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches

/* ---------- Texture helpers ---------- */
function usePlanetTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas")
    c.width = 512
    c.height = 512
    const ctx = c.getContext("2d")!
    const g = ctx.createRadialGradient(180, 160, 20, 256, 256, 380)
    g.addColorStop(0, "#8A5FD6")
    g.addColorStop(0.45, "#4A2E8C")
    g.addColorStop(1, "#160B2E")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
    ctx.globalAlpha = 0.18
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? "#C86BFA" : "#4CE0D2"
      const x = Math.random() * 512
      const y = Math.random() * 512
      const r = Math.random() * 40 + 6
      ctx.beginPath()
      ctx.ellipse(x, y, r, r * 0.4, Math.random() * Math.PI, 0, Math.PI * 2)
      ctx.fill()
    }
    return new THREE.CanvasTexture(c)
  }, [])
}

function makeGlowTexture(color: string) {
  const c = document.createElement("canvas")
  c.width = 256
  c.height = 256
  const ctx = c.getContext("2d")!
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, color)
  g.addColorStop(1, "rgba(0,0,0,0)")
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

function hexToRgba(hex: string, a: number) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${a})`
}

/* ---------- Starfield ---------- */
function Stars({ count, spread, size, opacity }: { count: number; spread: number; size: number; opacity: number }) {
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * spread
      pos[i * 3 + 1] = (Math.random() - 0.5) * spread
      pos[i * 3 + 2] = (Math.random() - 0.5) * spread
    }
    return pos
  }, [count, spread])

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#ffffff" size={size} transparent opacity={opacity} depthWrite={false} sizeAttenuation />
    </points>
  )
}

/* ---------- Planet ---------- */
function Planet() {
  const texture = usePlanetTexture()
  const glow = useMemo(() => makeGlowTexture("rgba(160,110,240,0.9)"), [])
  const ref = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (ref.current) ref.current.rotation.y += REDUCE_MOTION ? 0.0006 : 0.0018
  })

  return (
    <group>
      <mesh ref={ref}>
        <sphereGeometry args={[1.65, 64, 64]} />
        <meshStandardMaterial
          map={texture}
          roughness={0.6}
          metalness={0.15}
          emissive="#2a1550"
          emissiveIntensity={0.35}
        />
      </mesh>
      <sprite scale={[6.5, 6.5, 1]}>
        <spriteMaterial
          map={glow}
          transparent
          opacity={0.55}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </sprite>
    </group>
  )
}

/* ---------- Orbit rings ---------- */
function Rings() {
  return (
    <>
      {PERSONAS.map((p) => (
        <mesh key={p.id} rotation={[Math.PI / 2 + p.tilt, 0, 0]}>
          <ringGeometry args={[p.radius - 0.006, p.radius + 0.006, 128]} />
          <meshBasicMaterial color={p.color} transparent opacity={0.22} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </>
  )
}

/* ---------- Persona moon ---------- */
function Moon({
  persona,
  onHover,
  onSelect,
}: {
  persona: Persona
  onHover: (p: Persona | null) => void
  onSelect: (p: Persona) => void
}) {
  const groupRef = useRef<THREE.Group>(null)
  const [hovered, setHovered] = useState(false)
  const glow = useMemo(() => makeGlowTexture(hexToRgba(persona.hex, 0.9)), [persona.hex])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime * (REDUCE_MOTION ? 0.12 : 0.36)
    const angle = t * persona.speed * 2.2 + persona.phase
    const x = Math.cos(angle) * persona.radius
    const z = Math.sin(angle) * persona.radius
    const y = Math.sin(angle * 1.3) * persona.radius * Math.sin(persona.tilt)
    groupRef.current?.position.set(x, y, z)
  })

  return (
    <group ref={groupRef}>
      <mesh
        scale={hovered ? 1.25 : 1}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          onHover(persona)
          document.body.style.cursor = "pointer"
        }}
        onPointerOut={() => {
          setHovered(false)
          onHover(null)
          document.body.style.cursor = "default"
        }}
        onClick={(e) => {
          e.stopPropagation()
          onSelect(persona)
        }}
      >
        <sphereGeometry args={[0.27, 32, 32]} />
        <meshStandardMaterial color={persona.color} emissive={persona.color} emissiveIntensity={0.5} roughness={0.3} />
        <sprite scale={[1.7, 1.7, 1]}>
          <spriteMaterial
            map={glow}
            transparent
            opacity={0.85}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </sprite>
      </mesh>
      {hovered && (
        <Html center distanceFactor={9} position={[0, 0.55, 0]} zIndexRange={[5, 0]}>
          <div
            className="pointer-events-none whitespace-nowrap rounded-full border px-4 py-[6px] font-[family-name:var(--font-unbounded)] text-[13px] font-bold text-foreground"
            style={{
              background: "rgba(13,11,31,0.75)",
              borderColor: "rgba(255,255,255,0.15)",
              backdropFilter: "blur(4px)",
            }}
          >
            {persona.name}
          </div>
        </Html>
      )}
    </group>
  )
}

/* ---------- Camera parallax rig ---------- */
function ParallaxRig({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  const target = useRef({ x: 0, y: 0 })

  useFrame(({ pointer }) => {
    if (!ref.current) return
    const tx = pointer.x * 0.5 * 0.3
    const ty = pointer.y * 0.5 * 0.2
    target.current.x += (tx - target.current.x) * 0.03
    target.current.y += (ty - target.current.y) * 0.03
    ref.current.rotation.y = target.current.x
    ref.current.rotation.x = target.current.y
  })

  return <group ref={ref}>{children}</group>
}

/* ---------- Scene root ---------- */
export function CosmicScene({ onSelect }: { onSelect: (p: Persona) => void }) {
  const [, setHovered] = useState<Persona | null>(null)

  return (
    <Canvas
      camera={{ position: [0, 0.6, 9.5], fov: 45, near: 0.1, far: 100 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "fixed", inset: 0 }}
    >
      <ambientLight color="#6a5aa0" intensity={0.7} />
      <pointLight color="#ffffff" intensity={1.1} distance={30} position={[4, 4, 6]} />

      <Stars count={900} spread={60} size={0.045} opacity={0.9} />
      <Stars count={400} spread={30} size={0.07} opacity={0.6} />

      <ParallaxRig>
        <Planet />
        <Rings />
        {PERSONAS.map((p) => (
          <Moon key={p.id} persona={p} onHover={setHovered} onSelect={onSelect} />
        ))}
      </ParallaxRig>
    </Canvas>
  )
}
