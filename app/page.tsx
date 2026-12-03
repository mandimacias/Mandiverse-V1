"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import dynamic from "next/dynamic"
import type { Persona } from "@/lib/personas"
import { WorldPanel } from "@/components/world-panel"
import { AvatarBuilder } from "@/components/avatar-builder"

const CosmicScene = dynamic(() => import("@/components/cosmic-scene").then((m) => m.CosmicScene), {
  ssr: false,
})

export default function Page() {
  const [selected, setSelected] = useState<Persona | null>(null)
  const [builderOpen, setBuilderOpen] = useState(false)

  return (
    <main className="relative h-dvh w-full overflow-hidden">
      <CosmicScene onSelect={setSelected} />

      {/* UI overlay */}
      <div className="pointer-events-none fixed inset-0 z-10">
        <p className="absolute left-1/2 top-[30px] -translate-x-1/2 text-[11px] font-semibold uppercase tracking-[0.28em] text-muted-foreground">
          Mandi Macias
        </p>

        <Link
          href="/account"
          className="pointer-events-auto absolute right-6 top-5 rounded-full border border-white/35 px-5 py-2 text-xs font-semibold tracking-[0.04em] text-foreground backdrop-blur-sm transition-colors hover:border-foreground hover:bg-foreground hover:text-background"
        >
          Traveler Login
        </Link>

        <div className="absolute left-1/2 top-[16%] w-[min(760px,82vw)] -translate-x-1/2 select-none text-center">
          <Image
            src="/mandiverse-logo.png"
            alt="The Mandiverse"
            width={760}
            height={330}
            priority
            className="animate-bob h-auto w-full"
            style={{
              filter:
                "drop-shadow(0 0 40px rgba(200,107,250,0.35)) drop-shadow(0 18px 30px rgba(0,0,0,0.35))",
            }}
          />
          <p className="mt-5 whitespace-nowrap text-sm font-medium tracking-[0.02em] text-muted-foreground">
            One artist. Four personas. Step into her world.
          </p>
        </div>

        <div className="animate-floaty absolute bottom-[112px] left-1/2 flex -translate-x-1/2 items-center gap-2 text-xs font-medium tracking-[0.05em] text-muted-foreground">
          <span className="h-[5px] w-[5px] rounded-full bg-muted-foreground" />
          Click a Mandi to enter her world
        </div>

        <button
          onClick={() => setBuilderOpen(true)}
          className="pointer-events-auto absolute bottom-11 left-1/2 -translate-x-1/2 cursor-pointer rounded-full border border-white/35 bg-transparent px-7 py-3.5 text-sm font-semibold tracking-[0.02em] text-foreground backdrop-blur-sm transition-all hover:border-foreground hover:bg-foreground hover:text-background hover:shadow-[0_0_40px_rgba(245,242,255,0.25)]"
        >
          Create Your Avatar
        </button>
      </div>

      <WorldPanel persona={selected} onClose={() => setSelected(null)} />
      <AvatarBuilder open={builderOpen} onClose={() => setBuilderOpen(false)} />
    </main>
  )
}
