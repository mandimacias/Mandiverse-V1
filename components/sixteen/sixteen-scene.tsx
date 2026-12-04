"use client"

import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { Html, useGLTF, useProgress } from "@react-three/drei"
import { Suspense, useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { worldMove } from "@/lib/world-controls"
import { WorldAvatar } from "@/components/world-avatar"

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

// Furniture footprints (room space, XZ) the avatar has to walk around, and the
// surfaces it may climb onto. Filled in once the room model has loaded.
type Footprint = { minX: number; maxX: number; minZ: number; maxZ: number }
const obstacles: Footprint[] = []
const walkables: THREE.Object3D[] = []
const AVATAR_RADIUS = 0.32
const WALKABLE_NAMES = /^(Bed|Treadmill)/i
// Flat floor coverings and loose floor clutter the avatar can step over.
const PASSABLE_NAMES = /^(Floor|body|Carpet|Yoga_mat|Eraser|Marker|Notebook|Paper|Book_Open)/i
const MAX_STEP_HEIGHT = 1.3

const footprint = (x: number, z: number, hw: number, hd: number): Footprint => ({
  minX: x - hw,
  maxX: x + hw,
  minZ: z - hd,
  maxZ: z + hd,
})
// Furniture that lives inside merged meshes, placed from the model's node positions.
const MANUAL_OBSTACLES: Footprint[] = [
  footprint(2.62, 4.53, 0.45, 0.45), // blue chair
  footprint(-2.25, -5.0, 0.65, 0.4), // vanity
  footprint(-2.27, -4.47, 0.3, 0.3), // barstool
  footprint(-1.21, 4.92, 0.4, 0.3), // lanterns
  footprint(3.87, -5.0, 0.7, 0.4), // cabinet
]

function blocked(x: number, z: number) {
  for (const o of obstacles) {
    if (
      x > o.minX - AVATAR_RADIUS &&
      x < o.maxX + AVATAR_RADIUS &&
      z > o.minZ - AVATAR_RADIUS &&
      z < o.maxZ + AVATAR_RADIUS
    ) {
      return true
    }
  }
  return false
}

// Bean bags the avatar can sit on, from the model's mesh bounds. Seated, she faces the table.
type Seat = { box: Footprint; x: number; z: number; lift: number; heading: number }
const TABLE_CENTER = { x: -0.28, z: -1.24 }
function seat(box: Footprint, lift: number): Seat {
  const x = (box.minX + box.maxX) / 2
  const z = (box.minZ + box.maxZ) / 2
  return { box, x, z, lift, heading: Math.atan2(TABLE_CENTER.x - x, TABLE_CENTER.z - z) }
}
const SEATS: Seat[] = [
  seat({ minX: 0.7, maxX: 3.03, minZ: -1.73, maxZ: 0.68 }, 0.25),
  seat({ minX: -2.73, maxX: -1.36, minZ: -2.65, maxZ: -1.19 }, 0.3),
]
const SIT_PUSH_TIME = 0.3
const MOVE_KEYS = new Set(["w", "s", "arrowup", "arrowdown"])

function seatNear(x: number, z: number, margin: number) {
  return (
    SEATS.find(
      (s) => x > s.box.minX - margin && x < s.box.maxX + margin && z > s.box.minZ - margin && z < s.box.maxZ + margin,
    ) ?? null
  )
}

const downRay = new THREE.Raycaster()
const rayOrigin = new THREE.Vector3()
const DOWN = new THREE.Vector3(0, -1, 0)
function surfaceHeight(x: number, z: number) {
  if (!walkables.length) return 0
  rayOrigin.set(x, 4, z)
  downRay.set(rayOrigin, DOWN)
  const hit = downRay.intersectObjects(walkables, true)[0]
  return hit ? hit.point.y : 0
}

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
  { id: "teddy", label: "Game", type: "game", pos: [-6.0, 0, -1.8], target: { size: [1.2, 1.4, 1.2], y: 0.8 } },
  {
    id: "workout",
    label: "Playlist",
    type: "playlist",
    pos: [4.0, 0, -1.4],
    target: { size: [1.6, 0.6, 2.4], y: 0.3 },
  },
  { id: "photos", label: "Quiz", type: "quiz", pos: [6.1, 0, 1.0], target: { size: [0.6, 2.4, 2.8], y: 2.3 } },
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

    scene.position.set(...MODEL_OFFSET)
    scene.updateMatrixWorld(true)
    obstacles.length = 0
    walkables.length = 0
    const world = new THREE.Box3()
    scene.traverse((o) => {
      const m = o as THREE.Mesh
      if (!m.isMesh || PASSABLE_NAMES.test(o.name)) return
      if (WALKABLE_NAMES.test(o.name)) {
        walkables.push(m)
        return
      }
      // Use this mesh's own geometry only; setFromObject would fold in unrelated child meshes.
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox()
      world.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld)
      // Skip wall-mounted pieces, things resting on other furniture, and flat clutter.
      if (world.min.y > 0.35 || world.max.y - world.min.y < 0.2) return
      // Some exported meshes merge pieces from across the room; their bounds are meaningless.
      if (world.max.x - world.min.x > 3 || world.max.z - world.min.z > 3) return
      obstacles.push({ minX: world.min.x, maxX: world.max.x, minZ: world.min.z, maxZ: world.max.z })
    })
    obstacles.push(...MANUAL_OBSTACLES)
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
  const [seated, setSeated] = useState(false)
  const seatRef = useRef<Seat | null>(null)
  const touchingSeat = useRef<Seat | null>(null)
  const sitRequest = useRef<Seat | null>(null)
  const standRequest = useRef(false)
  const stickReleased = useRef(false)
  const pushTime = useRef(0)
  const seatDist = useRef(Infinity)
  const nearDist = useRef(Infinity)
  const standPos = useMemo(() => new THREE.Vector3(), [])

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
      if (e.repeat) return
      if (seatRef.current) {
        if (k === "e" || MOVE_KEYS.has(k)) standRequest.current = true
        return
      }
      if (k !== "e") return
      // The Diary hotspot sits between the table and a bean bag, so E goes to whichever is closer.
      const seatTarget = touchingSeat.current
      if (seatTarget && (!near.current || seatDist.current < nearDist.current)) sitRequest.current = seatTarget
      else if (near.current) onOpen(near.current.type)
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
    let targetFacing = Math.atan2(fx, fz)
    const current = seatRef.current
    if (current) {
      // Joystick has to return to center before pushing it again stands her up.
      if (Math.abs(worldMove.x) + Math.abs(worldMove.y) < 0.1) stickReleased.current = true
      if (standRequest.current || (stickReleased.current && Math.abs(worldMove.y) > 0.5)) {
        standRequest.current = false
        seatRef.current = null
        setSeated(false)
        g.position.x = standPos.x
        g.position.z = standPos.z
      } else {
        const settle = Math.min(1, dt * 8)
        g.position.x += (current.x - g.position.x) * settle
        g.position.z += (current.z - g.position.z) * settle
        g.position.y += (current.lift - g.position.y) * settle
        targetFacing = current.heading
      }
    } else {
      if (forward) {
        // Resolve each axis separately so the avatar slides along furniture edges.
        const canStand = (x: number, z: number) => !blocked(x, z) && surfaceHeight(x, z) <= MAX_STEP_HEIGHT
        const nx = THREE.MathUtils.clamp(g.position.x + fx * forward * SPEED * dt, -BOUND_X, BOUND_X)
        if (canStand(nx, g.position.z)) g.position.x = nx
        const nz = THREE.MathUtils.clamp(g.position.z + fz * forward * SPEED * dt, BOUND_Z_MIN, BOUND_Z_MAX)
        if (canStand(g.position.x, nz)) g.position.z = nz
        // Walking into a bean bag for a moment sits her down on it.
        const ahead =
          forward > 0 ? seatNear(g.position.x + fx * 0.2, g.position.z + fz * 0.2, AVATAR_RADIUS + 0.02) : null
        pushTime.current = ahead ? pushTime.current + dt : 0
        if (ahead && pushTime.current > SIT_PUSH_TIME) sitRequest.current = ahead
      } else {
        pushTime.current = 0
      }
      g.position.y += (surfaceHeight(g.position.x, g.position.z) - g.position.y) * Math.min(1, dt * 14)
      const touching = seatNear(g.position.x, g.position.z, AVATAR_RADIUS + 0.35)
      touchingSeat.current = touching
      seatDist.current = touching
        ? Math.hypot(
            Math.max(touching.box.minX - g.position.x, 0, g.position.x - touching.box.maxX),
            Math.max(touching.box.minZ - g.position.z, 0, g.position.z - touching.box.maxZ),
          )
        : Infinity
      const request = sitRequest.current
      if (request) {
        sitRequest.current = null
        pushTime.current = 0
        standPos.copy(g.position)
        seatRef.current = request
        stickReleased.current = false
        standRequest.current = false
        setSeated(true)
      }
    }
    facing.current +=
      (((targetFacing - facing.current + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * Math.min(1, dt * 10)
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
    nearDist.current = closestDist
    const id = closest ? closest.id : null
    if (id !== lastActive.current) {
      lastActive.current = id
      onActive(closest)
    }
  })

  return (
    <group ref={ref} position={[0, 0, 2.6]}>
      <WorldAvatar height={1.75} sitting={seated} />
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
