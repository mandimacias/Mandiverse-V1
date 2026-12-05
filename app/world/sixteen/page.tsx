"use client"

import { useState } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { ArrowLeft } from "lucide-react"
import { SixteenModals } from "@/components/sixteen/sixteen-modals"
import type { HotspotType } from "@/components/sixteen/sixteen-scene"
import { WorldTouchControls } from "@/components/world-touch-controls"
import { useIsTouch } from "@/lib/world-controls"
import { WorldMusic } from "@/components/sixteen/world-music"
import { DanceButton } from "@/components/dance-button"

const SixteenScene = dynamic(() => import("@/components/sixteen/sixteen-scene").then((m) => m.SixteenScene), {
  ssr: false,
})

export default function SixteenWorldPage() {
  const [near, setNear] = useState<string | null>(null)
  const [modal, setModal] = useState<HotspotType | null>(null)
  const isTouch = useIsTouch()

  return (
    <main
      className="relative h-dvh w-full overflow-hidden"
      style={{ ["--sixteen" as string]: "#FF8FD4", background: "#F3D9CB", color: "#3A2734" }}
    >
      <SixteenScene onNear={setNear} onOpen={setModal} />

      {/* Overlay UI */}
      <div className="pointer-events-none fixed inset-0 z-10">
        <div className="absolute inset-x-5 top-[max(1.25rem,env(safe-area-inset-top))] flex items-start justify-between gap-3">
          <Link
            href="/"
            className="pointer-events-auto rounded-full px-[18px] py-2.5 text-[13px] font-semibold backdrop-blur-sm transition-colors"
            style={{
              border: "1px solid rgba(58,39,52,0.2)",
              background: "rgba(255,255,255,0.55)",
              color: "#3A2734",
            }}
          >
            <span className="flex items-center gap-1.5">
              <ArrowLeft size={14} />
              Back to Mandiverse
            </span>
          </Link>

          <div className="text-right">
            <div className="font-[family-name:var(--font-unbounded)] text-xl font-extrabold" style={{ color: "#E656B0" }}>
              SIXTEEN
            </div>
            <div className="text-[11px] uppercase tracking-[0.06em]" style={{ color: "#8A6E7A" }}>
              EP · Make Me Your Star
            </div>
          </div>
        </div>

        {/* Interaction prompt */}
        <div
          className={`absolute bottom-[100px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-5 py-2.5 font-[family-name:var(--font-unbounded)] text-[13px] font-bold transition-all duration-200 ${
            near ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"
          }`}
          style={{ background: "#FF8FD4", color: "#3A2734" }}
        >
          {near ? `Press E — ${near}` : ""}
        </div>

        {/* Controls hint */}
        <div
          className="absolute top-[calc(env(safe-area-inset-top)+5rem)] left-1/2 w-max max-w-[calc(100%-7.5rem)] -translate-x-1/2 rounded-2xl text-center md:top-auto md:bottom-6 md:max-w-[calc(100%-2.5rem)] md:rounded-full px-[18px] py-2.5 text-xs tracking-[0.02em] backdrop-blur-sm"
          style={{ background: "rgba(255,255,255,0.6)", color: "#3A2734" }}
        >
          {isTouch ? (
            <>
              <b style={{ color: "#E656B0" }}>Joystick</b> to walk and turn · <b style={{ color: "#E656B0" }}>Swipe</b> to look ·{" "}
              <b style={{ color: "#E656B0" }}>TAP</b> to interact
            </>
          ) : (
            <>
              <b style={{ color: "#E656B0" }}>W/S</b> to walk · <b style={{ color: "#E656B0" }}>A/D</b> to turn ·{" "}
              <b style={{ color: "#E656B0" }}>Drag</b> to look ·{" "}
              <b style={{ color: "#E656B0" }}>Scroll</b> to zoom · <b style={{ color: "#E656B0" }}>E</b> to interact ·{" "}
              <b style={{ color: "#E656B0" }}>Space</b> to jump (hold it on the bed)
            </>
          )}
        </div>
      </div>

      {isTouch && <WorldTouchControls accent="#FF8FD4" accentText="#3A2734" near={near} />}
      {isTouch && (
        <button
          type="button"
          aria-label="Jump"
          onPointerDown={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: " " }))}
          onPointerUp={() => window.dispatchEvent(new KeyboardEvent("keyup", { key: " " }))}
          onPointerCancel={() => window.dispatchEvent(new KeyboardEvent("keyup", { key: " " }))}
          className="pointer-events-auto fixed bottom-[132px] right-9 z-20 flex h-14 w-14 touch-none select-none items-center justify-center rounded-full border-2 font-[family-name:var(--font-unbounded)] text-[11px] font-extrabold shadow-lg backdrop-blur-sm"
          style={{ background: "rgba(255,255,255,0.7)", borderColor: "#FF8FD4", color: "#3A2734" }}
        >
          JUMP
        </button>
      )}

      <DanceButton accent="#FF8FD4" accentText="#3A2734" />

      <SixteenModals active={modal} onClose={() => setModal(null)} />

      <WorldMusic />
    </main>
  )
}
