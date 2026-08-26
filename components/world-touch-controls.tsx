"use client"

import { useRef } from "react"
import { worldMove, resetWorldMove, triggerInteract } from "@/lib/world-controls"

const MAX_R = 40

/**
 * Mobile-only walk + interact controls: a drag joystick (bottom-left) that
 * feeds the shared movement vector, and a TAP button (bottom-right) shown when
 * the player is near a hotspot. Rendered outside the Canvas by each world page.
 */
export function WorldTouchControls({
  accent,
  accentText = "#ffffff",
  near,
}: {
  accent: string
  accentText?: string
  near: string | null
}) {
  const knobRef = useRef<HTMLDivElement>(null)
  const origin = useRef({ x: 0, y: 0 })
  const dragging = useRef(false)

  const start = (e: React.TouchEvent) => {
    dragging.current = true
    const t = e.touches[0]
    origin.current = { x: t.clientX, y: t.clientY }
  }

  const move = (e: React.TouchEvent) => {
    if (!dragging.current) return
    const t = e.touches[0]
    let dx = t.clientX - origin.current.x
    let dy = t.clientY - origin.current.y
    const len = Math.hypot(dx, dy)
    if (len > MAX_R) {
      dx = (dx / len) * MAX_R
      dy = (dy / len) * MAX_R
    }
    worldMove.x = dx / MAX_R
    worldMove.y = dy / MAX_R
    if (knobRef.current) {
      knobRef.current.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`
    }
  }

  const end = () => {
    dragging.current = false
    resetWorldMove()
    if (knobRef.current) knobRef.current.style.transform = "translate(-50%, -50%)"
  }

  return (
    <>
      {/* Joystick */}
      <div
        className="pointer-events-auto fixed bottom-7 left-7 z-20 h-[120px] w-[120px] touch-none select-none"
        onTouchStart={start}
        onTouchMove={move}
        onTouchEnd={end}
        onTouchCancel={end}
        aria-hidden
      >
        <div className="absolute inset-0 rounded-full border-2 border-white/20 bg-white/[0.08]" />
        <div
          ref={knobRef}
          className="absolute left-1/2 top-1/2 h-[52px] w-[52px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/60 bg-white/35"
        />
      </div>

      {/* Tap-to-interact */}
      <button
        type="button"
        aria-label={near ? `Interact with ${near}` : "Interact"}
        onClick={triggerInteract}
        className={`pointer-events-auto fixed bottom-9 right-7 z-20 flex h-[74px] w-[74px] items-center justify-center rounded-full border-2 font-[family-name:var(--font-unbounded)] text-[13px] font-extrabold shadow-lg backdrop-blur-sm transition-all duration-200 ${
          near ? "scale-100 opacity-100" : "pointer-events-none scale-90 opacity-0"
        }`}
        style={{ background: accent, borderColor: "rgba(255,255,255,0.5)", color: accentText }}
      >
        TAP
      </button>
    </>
  )
}
