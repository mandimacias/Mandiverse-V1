"use client"

import Link from "next/link"
import { X } from "lucide-react"
import type { Persona } from "@/lib/personas"

export function WorldPanel({
  persona,
  onClose,
}: {
  persona: Persona | null
  onClose: () => void
}) {
  const open = persona !== null

  return (
    <div
      className={`fixed inset-0 z-20 flex items-center justify-center transition-opacity duration-300 ${
        open ? "visible opacity-100" : "invisible opacity-0"
      }`}
      style={{ background: "var(--panel)", backdropFilter: "blur(12px)" }}
      role="dialog"
      aria-modal="true"
      aria-hidden={!open}
    >
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute right-7 top-7 flex h-10 w-10 items-center justify-center rounded-full border border-border bg-transparent text-foreground transition-colors hover:bg-white/10"
      >
        <X size={16} />
      </button>

      <div
        className={`w-[min(480px,88vw)] text-center transition-transform duration-300 ${
          open ? "translate-y-0" : "translate-y-4"
        }`}
      >
        <div
          className="mx-auto mb-6 h-[84px] w-[84px] rounded-full"
          style={{
            background: `radial-gradient(circle at 35% 30%, #fff, ${persona?.hex ?? "#FF8FD4"} 55%)`,
            boxShadow: `0 0 60px 10px ${persona?.hex ?? "#FF8FD4"}`,
          }}
        />
        <h2 className="mb-1.5 font-[family-name:var(--font-unbounded)] text-[clamp(30px,6vw,48px)] font-extrabold tracking-tight text-foreground">
          {persona?.name}
        </h2>
        <p className="mb-4 text-xs uppercase tracking-[0.08em] text-foreground/75">EP · {persona?.ep}</p>
        <p className="mb-6 text-[15px] leading-relaxed text-foreground/85">{persona?.tagline}</p>

        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {["Quiz", "Playlist", "Blog", "Games"].map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-white/25 px-3 py-[7px] text-[11px] uppercase tracking-[0.08em] text-foreground/85"
            >
              {tag}
            </span>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {persona?.world ? (
            <Link
              href={`/world/${persona.id}`}
              className="rounded-full px-6 py-3 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5"
              style={{ background: persona.hex, boxShadow: `0 0 30px ${persona.hex}` }}
            >
              Enter World →
            </Link>
          ) : (
            <button
              disabled
              className="cursor-not-allowed rounded-full bg-white px-6 py-3 text-sm font-semibold text-background opacity-45"
            >
              Enter World →
            </button>
          )}
          <button
            onClick={onClose}
            className="rounded-full border border-white/25 bg-transparent px-6 py-3 text-sm font-semibold text-foreground transition-transform hover:-translate-y-0.5"
          >
            Back to orbit
          </button>
        </div>

        {!persona?.world && (
          <p className="mt-4 text-xs text-foreground/60">This persona&apos;s world is still being built.</p>
        )}
      </div>
    </div>
  )
}
