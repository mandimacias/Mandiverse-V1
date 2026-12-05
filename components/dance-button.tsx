"use client"

import { useEffect, useState } from "react"
import { Music } from "lucide-react"

export const DANCE_TOGGLE_EVENT = "avatar-dance-toggle"
export const DANCE_STATE_EVENT = "avatar-dance-state"

/** Toggles the avatar's dance. WorldAvatar stops dancing on its own once she walks. */
export function DanceButton({ accent, accentText }: { accent: string; accentText: string }) {
  const [dancing, setDancing] = useState(false)

  useEffect(() => {
    const onState = (e: Event) => setDancing(Boolean((e as CustomEvent<boolean>).detail))
    window.addEventListener(DANCE_STATE_EVENT, onState)
    return () => window.removeEventListener(DANCE_STATE_EVENT, onState)
  }, [])

  return (
    <button
      type="button"
      aria-pressed={dancing}
      onClick={(e) => {
        window.dispatchEvent(new Event(DANCE_TOGGLE_EVENT))
        e.currentTarget.blur()
      }}
      className="pointer-events-auto fixed bottom-6 right-5 z-20 flex items-center gap-2 rounded-full border-2 px-4 py-2.5 font-[family-name:var(--font-unbounded)] text-[12px] font-extrabold shadow-lg backdrop-blur-sm transition-transform active:scale-95"
      style={
        dancing
          ? { background: accent, borderColor: accent, color: accentText }
          : { background: "rgba(255,255,255,0.7)", borderColor: accent, color: "#2A1F27" }
      }
    >
      <Music size={16} aria-hidden="true" />
      {dancing ? "Stop" : "Dance"}
    </button>
  )
}
