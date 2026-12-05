"use client"

import { useState } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { ArrowLeft } from "lucide-react"
import { LovesickModals } from "@/components/lovesick/lovesick-modals"
import type { HotspotType } from "@/components/lovesick/lovesick-scene"
import { WorldTouchControls } from "@/components/world-touch-controls"
import { DanceButton } from "@/components/dance-button"
import { useIsTouch } from "@/lib/world-controls"

const LovesickScene = dynamic(() => import("@/components/lovesick/lovesick-scene").then((m) => m.LovesickScene), {
  ssr: false,
})

export default function LovesickWorldPage() {
  const [near, setNear] = useState<string | null>(null)
  const [modal, setModal] = useState<HotspotType | null>(null)
  const isTouch = useIsTouch()

  return (
    <main
      className="relative h-dvh w-full overflow-hidden"
      style={{ ["--lovesick" as string]: "#FF2E8B", background: "#F7E4EC", color: "#3A1A2A" }}
    >
      <LovesickScene onNear={setNear} onOpen={setModal} />

      {/* Overlay UI */}
      <div className="pointer-events-none fixed inset-0 z-10">
        <div className="absolute inset-x-5 top-[max(1.25rem,env(safe-area-inset-top))] flex items-start justify-between gap-3">
          <Link
            href="/"
            className="pointer-events-auto rounded-full px-[18px] py-2.5 text-[13px] font-semibold backdrop-blur-sm transition-colors"
            style={{
              border: "1px solid rgba(58,26,42,0.2)",
              background: "rgba(255,255,255,0.6)",
              color: "#3A1A2A",
            }}
          >
            <span className="flex items-center gap-1.5">
              <ArrowLeft size={14} />
              Back to Mandiverse
            </span>
          </Link>

          <div className="text-right">
            <div className="font-[family-name:var(--font-unbounded)] text-xl font-extrabold" style={{ color: "#C10A63" }}>
              LOVESICK
            </div>
            <div className="text-[11px] uppercase tracking-[0.06em]" style={{ color: "#8A5A6E" }}>
              EP · Matters of the Heart
            </div>
          </div>
        </div>

        {/* Interaction prompt */}
        <div
          className={`absolute bottom-[100px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-5 py-2.5 font-[family-name:var(--font-unbounded)] text-[13px] font-bold text-white transition-all duration-200 ${
            near ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"
          }`}
          style={{ background: "#FF2E8B" }}
        >
          {near ? `Press E — ${near}` : ""}
        </div>

        {/* Controls hint */}
        <div
          className="absolute top-[calc(env(safe-area-inset-top)+5rem)] left-1/2 w-max max-w-[calc(100%-7.5rem)] -translate-x-1/2 rounded-2xl text-center md:top-auto md:bottom-6 md:max-w-[calc(100%-2.5rem)] md:rounded-full px-[18px] py-2.5 text-xs tracking-[0.02em] backdrop-blur-sm"
          style={{ background: "rgba(255,255,255,0.65)", color: "#3A1A2A" }}
        >
          {isTouch ? (
            <>
              <b style={{ color: "#C10A63" }}>Drag</b> to walk · <b style={{ color: "#C10A63" }}>TAP</b> to interact
            </>
          ) : (
            <>
              <b style={{ color: "#C10A63" }}>WASD / Arrows</b> to walk · <b style={{ color: "#C10A63" }}>E</b> or click
              to interact
            </>
          )}
        </div>
      </div>

      {isTouch && <WorldTouchControls accent="#FF2E8B" accentText="#ffffff" near={near} />}

      <DanceButton accent="#FF2E8B" accentText="#ffffff" />

      <LovesickModals active={modal} onClose={() => setModal(null)} />
    </main>
  )
}
