"use client"

import { useState } from "react"
import { X, Circle, Square, Diamond } from "lucide-react"

const COLORS = ["#FF8FD4", "#FF2E8B", "#C4110C", "#4536D6", "#FFFFFF"]
const SHAPES = [
  { k: "circle", r: "50%", Icon: Circle },
  { k: "square", r: "16px", Icon: Square },
  { k: "squircle", r: "34% 66% 66% 34%", Icon: Diamond },
]
const FACES = ["🤩", "🪩", "🥹", "🪐", "😈"]

export function AvatarBuilder({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [color, setColor] = useState(COLORS[0])
  const [shape, setShape] = useState(SHAPES[0].k)
  const [face, setFace] = useState(FACES[0])
  const [note, setNote] = useState("Nothing is saved yet — avatars unlock with fan accounts.")

  const shapeDef = SHAPES.find((s) => s.k === shape)!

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

      <div className="w-[min(420px,88vw)] text-center">
        <h2 className="mb-1.5 font-[family-name:var(--font-unbounded)] text-[28px] font-extrabold text-foreground">
          Build your avatar
        </h2>
        <p className="mb-7 text-[13px] text-foreground/80">
          Pick a color, a shape, and a face. Full accounts are on the way — this is a preview.
        </p>

        <div
          className="mx-auto mb-7 flex h-[110px] w-[110px] items-center justify-center text-[42px] transition-all"
          style={{
            background: color,
            borderRadius: shapeDef.r,
            boxShadow: `0 0 50px 8px ${color}88`,
          }}
        >
          {face}
        </div>

        <div className="mb-6 flex flex-wrap justify-center gap-2.5">
          {COLORS.map((c) => (
            <button
              key={c}
              aria-label={`Color ${c}`}
              onClick={() => setColor(c)}
              className={`h-[30px] w-[30px] rounded-full border-2 transition-transform ${
                color === c ? "scale-110 border-white" : "border-transparent"
              }`}
              style={{ background: c }}
            />
          ))}
        </div>

        <div className="mb-6 flex flex-wrap justify-center gap-2.5">
          {SHAPES.map((s) => (
            <button
              key={s.k}
              aria-label={`Shape ${s.k}`}
              onClick={() => setShape(s.k)}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border text-foreground transition-colors ${
                shape === s.k ? "border-white bg-white/20" : "border-white/25 bg-white/[0.08]"
              }`}
            >
              <s.Icon size={18} />
            </button>
          ))}
        </div>

        <div className="mb-6 flex flex-wrap justify-center gap-2.5">
          {FACES.map((f) => (
            <button
              key={f}
              aria-label={`Face ${f}`}
              onClick={() => setFace(f)}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border text-lg transition-colors ${
                face === f ? "border-white bg-white/20" : "border-white/25 bg-white/[0.08]"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <button
          onClick={() => setNote("Preview saved for this session — real fan accounts are coming soon!")}
          className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-background transition-transform hover:-translate-y-0.5"
        >
          Save Avatar (Preview)
        </button>

        <p className="mt-4 text-xs text-foreground/60">{note}</p>
      </div>
    </div>
  )
}
