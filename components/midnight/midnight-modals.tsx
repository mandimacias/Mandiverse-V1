"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { X } from "lucide-react"
import type { HotspotType } from "./midnight-scene"

const PURPLE = "#6C5CE7"
const PURPLE_L = "#B39CFF"
const TEXT_1 = "#F0EEFF"
const TEXT_2 = "#A79EDB"

function Shell({
  eyebrow,
  title,
  onClose,
  children,
}: {
  eyebrow: string
  title?: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center px-5"
      style={{ background: "rgba(10,8,26,0.82)", backdropFilter: "blur(10px)" }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative max-h-[80vh] w-[min(460px,88vw)] overflow-y-auto rounded-3xl p-[34px] text-center"
        style={{ background: "rgba(20,16,42,0.98)", border: "1px solid rgba(108,92,231,0.3)", color: TEXT_1 }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-[18px] top-[18px] flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/10"
          style={{ border: "1px solid rgba(255,255,255,0.2)", color: TEXT_1 }}
        >
          <X size={15} />
        </button>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: PURPLE_L }}>
          {eyebrow}
        </p>
        {title ? (
          <h2
            className="mb-[18px] font-[family-name:var(--font-unbounded)] text-2xl font-extrabold"
            style={{ color: TEXT_1 }}
          >
            {title}
          </h2>
        ) : null}
        {children}
      </div>
    </div>
  )
}

/* ---------- DJ Booth playlist ---------- */
function Playlist({ onClose }: { onClose: () => void }) {
  const tracks = [
    { n: "01", t: "Guess the Party's Over Now??" },
    { n: "02", t: "Glitter on the Floor" },
    { n: "03", t: "3AM Confessions" },
  ]
  return (
    <Shell eyebrow="DJ Booth" title="Tonight's Set" onClose={onClose}>
      {tracks.map((tr) => (
        <div
          key={tr.n}
          className="mb-2.5 flex items-center gap-3 rounded-xl px-4 py-3 text-left"
          style={{ background: "rgba(108,92,231,0.12)" }}
        >
          <span className="w-5 font-[family-name:var(--font-unbounded)] text-[13px] font-bold" style={{ color: PURPLE_L }}>
            {tr.n}
          </span>
          <span className="text-[13px]" style={{ color: TEXT_1 }}>
            {tr.t}
            <small className="block text-[11px]" style={{ color: TEXT_2 }}>
              Midnight Mandi
            </small>
          </span>
        </div>
      ))}
      <p className="mt-3.5 text-xs" style={{ color: TEXT_2 }}>
        Real Spotify / Apple Music embed goes here once tracks are live.
      </p>
    </Shell>
  )
}

/* ---------- Paparazzi confessions ---------- */
const CONFESSIONS = [
  "SPOTTED: Midnight leaving the afterparty at 3am, no shoes, holding someone else's jacket. Witnesses say she was 'having the best night of her life.'",
  "EXCLUSIVE: Midnight was seen crying and laughing at the same time on a rooftop. A source says 'it was giving both breakdown and breakthrough.'",
  "CONFIRMED: Midnight left her own party early to watch the sunrise alone. No further comment.",
]

function Confessions({ onClose }: { onClose: () => void }) {
  const [idx, setIdx] = useState(0)
  const go = (dir: number) => setIdx((i) => (i + dir + CONFESSIONS.length) % CONFESSIONS.length)
  return (
    <Shell eyebrow="Paparazzi Wall" onClose={onClose}>
      <span
        className="mb-3 inline-block rounded-md px-2.5 py-1 font-[family-name:var(--font-unbounded)] text-[11px] font-extrabold text-white"
        style={{ background: "#FF2E8B" }}
      >
        MIDNIGHT CONFESSIONS
      </span>
      <p className="mb-5 text-left text-sm leading-[1.7]" style={{ color: TEXT_2 }}>
        {CONFESSIONS[idx]}
      </p>
      <div className="flex justify-between">
        <button
          onClick={() => go(-1)}
          className="rounded-full px-[22px] py-3 text-[13px] font-semibold"
          style={{ border: "1px solid rgba(255,255,255,0.2)", color: TEXT_1 }}
        >
          ← Prev
        </button>
        <button
          onClick={() => go(1)}
          className="rounded-full px-[22px] py-3 text-[13px] font-semibold"
          style={{ border: "1px solid rgba(255,255,255,0.2)", color: TEXT_1 }}
        >
          Next →
        </button>
      </div>
    </Shell>
  )
}

/* ---------- VIP quiz ---------- */
const QUESTIONS = [
  {
    q: "It's 1am. You are:",
    opts: ["Still on the dance floor, obviously", "Deep in a heart-to-heart in the corner", "Already planning the after-afterparty"],
  },
  {
    q: "Your exit strategy:",
    opts: ["There is no exit, I am the party", "Slip out without saying goodbye", "Drag everyone to one more place"],
  },
]

function Quiz({ onClose }: { onClose: () => void }) {
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)

  const pick = (opt: string) => {
    setPicked(opt)
    setTimeout(() => {
      setPicked(null)
      setIdx((i) => i + 1)
    }, 350)
  }

  return (
    <Shell eyebrow="VIP Rope" title="What's Your Nightlife Persona?" onClose={onClose}>
      {idx >= QUESTIONS.length ? (
        <>
          <p className="mb-4 text-sm" style={{ color: TEXT_2 }}>
            You&apos;re the <strong style={{ color: PURPLE_L }}>Main Character of the Night</strong> — chaotic,
            magnetic, gone before anyone notices.
          </p>
          <button
            onClick={() => setIdx(0)}
            className="rounded-full px-[22px] py-3 text-[13px] font-bold text-white"
            style={{ background: PURPLE }}
          >
            Retake Quiz
          </button>
        </>
      ) : (
        <>
          <p className="mb-4 text-sm" style={{ color: TEXT_2 }}>
            {QUESTIONS[idx].q}
          </p>
          {QUESTIONS[idx].opts.map((o) => {
            const isPicked = picked === o
            return (
              <button
                key={o}
                onClick={() => pick(o)}
                className="mb-2.5 block w-full rounded-xl px-4 py-[13px] text-left text-sm transition-all"
                style={{
                  border: `1px solid ${isPicked ? PURPLE : "rgba(255,255,255,0.15)"}`,
                  background: isPicked ? PURPLE : "rgba(108,92,231,0.08)",
                  color: isPicked ? "#fff" : TEXT_1,
                  fontWeight: isPicked ? 600 : 400,
                }}
              >
                {o}
              </button>
            )
          })}
        </>
      )}
    </Shell>
  )
}

/* ---------- Simon-says dance floor game ---------- */
const PAD_COLORS = ["#FF2E8B", "#4CE0D2", "#B39CFF", "#FFD86B"]

function DanceGame({ onClose }: { onClose: () => void }) {
  const [status, setStatus] = useState("Round 0 — watch the pattern, then repeat it.")
  const [round, setRound] = useState(0)
  const [lit, setLit] = useState<number | null>(null)
  const [accepting, setAccepting] = useState(false)

  const seq = useRef<number[]>([])
  const userIdx = useRef(0)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  useEffect(() => {
    return () => timers.current.forEach(clearTimeout)
  }, [])

  const flash = useCallback((c: number, dur: number) => {
    return new Promise<void>((res) => {
      setLit(c)
      const t1 = setTimeout(() => {
        setLit(null)
        const t2 = setTimeout(res, 150)
        timers.current.push(t2)
      }, dur)
      timers.current.push(t1)
    })
  }, [])

  const playSequence = useCallback(
    async (r: number) => {
      setAccepting(false)
      setStatus(`Round ${r} — watch closely...`)
      await new Promise((res) => {
        const t = setTimeout(res, 400)
        timers.current.push(t)
      })
      for (const c of seq.current) await flash(c, 450)
      userIdx.current = 0
      setAccepting(true)
      setStatus(`Round ${r} — your turn!`)
    },
    [flash],
  )

  const nextRound = useCallback(() => {
    seq.current.push(Math.floor(Math.random() * 4))
    setRound((r) => {
      const nr = r + 1
      playSequence(nr)
      return nr
    })
  }, [playSequence])

  const start = () => {
    seq.current = []
    userIdx.current = 0
    setRound(0)
    nextRound()
  }

  const tapPad = (c: number) => {
    if (!accepting) return
    setLit(c)
    const t = setTimeout(() => setLit(null), 150)
    timers.current.push(t)
    if (c === seq.current[userIdx.current]) {
      userIdx.current++
      if (userIdx.current === seq.current.length) {
        setAccepting(false)
        const t2 = setTimeout(nextRound, 500)
        timers.current.push(t2)
      }
    } else {
      setAccepting(false)
      setStatus(`Game over — you danced through ${round - 1} rounds! Hit Start to try again.`)
    }
  }

  return (
    <Shell eyebrow="Dance Floor" title="Follow the Beat" onClose={onClose}>
      <p className="mb-3.5 text-sm" style={{ color: TEXT_2 }}>
        {status}
      </p>
      <div className="mx-auto mb-[18px] grid max-w-[260px] grid-cols-2 gap-3">
        {PAD_COLORS.map((c, i) => (
          <button
            key={c}
            aria-label={`Pad ${i + 1}`}
            onClick={() => tapPad(i)}
            className="aspect-square rounded-2xl transition-all"
            style={{
              background: c,
              opacity: lit === i ? 1 : 0.45,
              transform: lit === i ? "scale(0.96)" : "scale(1)",
            }}
          />
        ))}
      </div>
      <button
        onClick={start}
        className="rounded-full px-[22px] py-3 text-[13px] font-bold text-white"
        style={{ background: PURPLE }}
      >
        {round === 0 ? "Start" : "Restart"}
      </button>
    </Shell>
  )
}

/* ---------- Router ---------- */
export function MidnightModals({ active, onClose }: { active: HotspotType | null; onClose: () => void }) {
  if (!active) return null
  if (active === "playlist") return <Playlist onClose={onClose} />
  if (active === "confessions") return <Confessions onClose={onClose} />
  if (active === "quiz") return <Quiz onClose={onClose} />
  if (active === "game") return <DanceGame onClose={onClose} />
  return null
}
