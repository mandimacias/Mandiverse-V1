"use client"

import { useEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import type { HotspotType } from "./moody-scene"

function Shell({
  eyebrow,
  title,
  onClose,
  children,
}: {
  eyebrow: string
  title: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center px-5"
      style={{ background: "rgba(20,10,14,0.88)", backdropFilter: "blur(10px)" }}
      role="dialog"
      aria-modal="true"
    >
      <button
        onClick={onClose}
        aria-label="Close"
        className="absolute right-6 top-6 flex h-[38px] w-[38px] items-center justify-center rounded-full border border-white/20 bg-transparent text-foreground transition-colors hover:bg-white/10"
      >
        <X size={15} />
      </button>

      <div className="max-h-[80vh] w-[min(460px,88vw)] overflow-y-auto text-center">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[color:var(--moody)]">{eyebrow}</p>
        <h2 className="mb-5 font-[family-name:var(--font-unbounded)] text-[28px] font-extrabold text-foreground">
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}

function Playlist({ onClose }: { onClose: () => void }) {
  const tracks = [
    { n: "01", t: "Toxic" },
    { n: "02", t: "Say It To My Face" },
    { n: "03", t: "Not Sorry" },
  ]
  return (
    <Shell eyebrow="Boombox" title="Moody's Playlist" onClose={onClose}>
      {tracks.map((tr) => (
        <div
          key={tr.n}
          className="mb-2.5 flex items-center gap-3 rounded-xl bg-white/[0.05] px-4 py-3 text-left"
        >
          <span className="w-5 font-[family-name:var(--font-unbounded)] text-[13px] font-bold text-[color:var(--moody)]">
            {tr.n}
          </span>
          <span className="text-[13px] text-foreground">
            {tr.t}
            <small className="block text-[11px] text-muted-foreground">Moody Mandi</small>
          </span>
        </div>
      ))}
      <p className="mt-3.5 text-xs text-muted-foreground">Real Spotify / Apple Music embed goes here once tracks are live.</p>
    </Shell>
  )
}

const QUIZ = [
  { q: "Someone cuts you off mid-sentence. You:", opts: ["Let it go, not worth it", "Call it out immediately", "Bring it up later, calmly"] },
  { q: "Your go-to way to release anger:", opts: ["Loud music, alone", "Talk it out with someone", "Write it down / journal"] },
]

function Quiz({ onClose }: { onClose: () => void }) {
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)

  const choose = (o: string) => {
    setPicked(o)
    setTimeout(() => {
      setPicked(null)
      setIdx((i) => i + 1)
    }, 350)
  }

  return (
    <Shell eyebrow="Graffiti Wall" title="How Moody Are You?" onClose={onClose}>
      {idx >= QUIZ.length ? (
        <>
          <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
            You&apos;re 78% Moody. Raw, honest, allergic to fake politeness.
          </p>
          <button
            onClick={() => setIdx(0)}
            className="rounded-full bg-[color:var(--moody)] px-6 py-3 text-[13px] font-bold text-[#1a0d10]"
          >
            Retake Quiz
          </button>
        </>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted-foreground">{QUIZ[idx].q}</p>
          {QUIZ[idx].opts.map((o) => (
            <button
              key={o}
              onClick={() => choose(o)}
              className={`mb-2.5 block w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                picked === o
                  ? "border-[color:var(--moody)] bg-[color:var(--moody)] font-semibold text-[#1a0d10]"
                  : "border-white/15 bg-white/[0.04] text-foreground hover:border-[color:var(--moody)] hover:bg-[color:var(--moody)]/15"
              }`}
            >
              {o}
            </button>
          ))}
        </>
      )}
    </Shell>
  )
}

function Blog({ onClose }: { onClose: () => void }) {
  return (
    <Shell eyebrow="Torn Poster" title={'Behind "Toxic"'} onClose={onClose}>
      <p className="mb-6 text-left text-sm leading-[1.7] text-muted-foreground">
        This EP came from every time I swallowed something I should&apos;ve said out loud. Moody isn&apos;t the villain
        era — she&apos;s the honest one...
      </p>
      <button
        disabled
        className="cursor-not-allowed rounded-full bg-[color:var(--moody)] px-6 py-3 text-[13px] font-bold text-[#1a0d10] opacity-60"
      >
        Read Full Post →
      </button>
    </Shell>
  )
}

function Game({ onClose }: { onClose: () => void }) {
  const [count, setCount] = useState(0)
  const [active, setActive] = useState(false)
  const [progress, setProgress] = useState(0)
  const [note, setNote] = useState("Tap as fast as you can for 5 seconds.")
  const timer = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current)
    }
  }, [])

  const smash = () => {
    if (!active) {
      setActive(true)
      setCount(0)
      setProgress(0)
      setNote("GO!")
      let left = 5
      timer.current = setInterval(() => {
        left -= 0.1
        setProgress(((5 - left) / 5) * 100)
        if (left <= 0) {
          if (timer.current) clearInterval(timer.current)
          setActive(false)
          setCount((c) => {
            setNote(`Final score: ${c} smashes. Tap to try again.`)
            return c
          })
        }
      }, 100)
    } else {
      setCount((c) => c + 1)
    }
  }

  return (
    <Shell eyebrow="Arcade Cabinet" title="Rage Meter" onClose={onClose}>
      <div className="flex flex-col items-center gap-4">
        <div className="font-[family-name:var(--font-unbounded)] text-[32px] font-extrabold text-foreground">
          {count}
        </div>
        <div className="h-2 w-full overflow-hidden rounded bg-white/10">
          <div className="h-full bg-[color:var(--moody)] transition-[width] duration-100" style={{ width: `${progress}%` }} />
        </div>
        <button
          onClick={smash}
          className="h-[150px] w-[150px] rounded-full font-[family-name:var(--font-unbounded)] text-base font-black text-[#1a0d10] transition-transform active:scale-90"
          style={{
            background: "radial-gradient(circle at 35% 30%, #FF8A5E, var(--moody) 70%)",
            boxShadow: "0 0 40px rgba(232,36,26,0.45)",
          }}
        >
          SMASH
        </button>
        <p className="text-xs text-muted-foreground">{note}</p>
      </div>
    </Shell>
  )
}

export function MoodyModals({ active, onClose }: { active: HotspotType | null; onClose: () => void }) {
  if (!active) return null
  if (active === "playlist") return <Playlist onClose={onClose} />
  if (active === "quiz") return <Quiz onClose={onClose} />
  if (active === "blog") return <Blog onClose={onClose} />
  if (active === "game") return <Game onClose={onClose} />
  return null
}
