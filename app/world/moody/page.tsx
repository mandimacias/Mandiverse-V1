"use client"

import { useState } from "react"
import Link from "next/link"
import dynamic from "next/dynamic"
import { ArrowLeft } from "lucide-react"
import { MoodyModals } from "@/components/moody/moody-modals"
import type { HotspotType } from "@/components/moody/moody-scene"
import { WorldTouchControls } from "@/components/world-touch-controls"
import { DanceButton } from "@/components/dance-button"
import { useIsTouch } from "@/lib/world-controls"

const MoodyScene = dynamic(() => import("@/components/moody/moody-scene").then((m) => m.MoodyScene), {
  ssr: false,
})

export default function MoodyWorldPage() {
  const [near, setNear] = useState<string | null>(null)
  const [modal, setModal] = useState<HotspotType | null>(null)
  const isTouch = useIsTouch()

  return (
    <main
      className="relative h-dvh w-full overflow-hidden"
      style={{ ["--moody" as string]: "#C4110C", background: "#1a0d10" }}
    >
      <MoodyScene onNear={setNear} onOpen={setModal} />

      {/* Overlay UI */}
      <div className="pointer-events-none fixed inset-0 z-10">
        <div className="absolute inset-x-5 top-[max(1.25rem,env(safe-area-inset-top))] flex items-start justify-between gap-3">
          <Link
            href="/"
            className="pointer-events-auto rounded-full border border-white/20 bg-black/35 px-[18px] py-2.5 text-[13px] font-semibold text-foreground backdrop-blur-sm transition-colors hover:bg-black/55"
          >
            <span className="flex items-center gap-1.5">
              <ArrowLeft size={14} />
              Back to Mandiverse
            </span>
          </Link>

          <div className="text-right">
            <div className="font-[family-name:var(--font-unbounded)] text-xl font-extrabold text-[color:var(--moody)]">
              MOODY
            </div>
            <div className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">EP · Toxic</div>
          </div>
        </div>

        {/* Interaction prompt */}
        <div
          className={`absolute bottom-[100px] left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-5 py-2.5 font-[family-name:var(--font-unbounded)] text-[13px] font-bold text-[#1a0d10] transition-all duration-200 ${
            near ? "translate-y-0 opacity-100" : "translate-y-1.5 opacity-0"
          }`}
          style={{ background: "var(--moody)" }}
        >
          {near ? `Press E — ${near}` : ""}
        </div>

        {/* Controls hint */}
        <div className="absolute top-[calc(env(safe-area-inset-top)+5rem)] left-1/2 w-max max-w-[calc(100%-7.5rem)] -translate-x-1/2 rounded-2xl text-center md:top-auto md:bottom-6 md:max-w-[calc(100%-2.5rem)] md:rounded-full bg-black/35 px-[18px] py-2.5 text-xs tracking-[0.02em] text-muted-foreground backdrop-blur-sm">
          {isTouch ? (
            <>
              <b className="text-foreground">Drag</b> to walk · <b className="text-foreground">TAP</b> to interact
            </>
          ) : (
            <>
              <b className="text-foreground">WASD / Arrows</b> to walk · <b className="text-foreground">E</b> or click to
              interact
            </>
          )}
        </div>
      </div>

      {isTouch && <WorldTouchControls accent="var(--moody)" accentText="#1a0d10" near={near} />}

      <DanceButton accent="var(--moody)" accentText="#1a0d10" />

      <MoodyModals active={modal} onClose={() => setModal(null)} />
    </main>
  )
}
