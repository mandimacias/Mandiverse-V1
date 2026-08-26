"use client"

import { useState } from "react"
import { X } from "lucide-react"
import type { HotspotType } from "./lovesick-scene"

const PINK = "#FF2E8B"
const PINK_D = "#C10A63"
const TEXT_1 = "#3A1A2A"
const TEXT_2 = "#8A5A6E"

function Shell({
  eyebrow,
  title,
  masthead,
  onClose,
  children,
}: {
  eyebrow: string
  title?: string
  masthead?: string
  onClose: () => void
  children: React.ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center px-5"
      style={{ background: "rgba(58,20,40,0.55)", backdropFilter: "blur(10px)" }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative max-h-[80vh] w-[min(460px,88vw)] overflow-y-auto rounded-3xl p-[34px] text-center"
        style={{ background: "rgba(255,247,251,0.98)", color: TEXT_1 }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-[18px] top-[18px] flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-black/5"
          style={{ border: "1px solid rgba(58,20,40,0.15)", color: TEXT_1 }}
        >
          <X size={15} />
        </button>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: PINK_D }}>
          {eyebrow}
        </p>
        {masthead ? (
          <div
            className="mb-3.5 pb-2 font-[family-name:var(--font-unbounded)] text-xl font-black"
            style={{ borderBottom: `3px double ${TEXT_1}` }}
          >
            {masthead}
          </div>
        ) : null}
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

/* ---------- Dear Lovesick advice column ---------- */
const ADVICE = [
  {
    letter: "Dear Lovesick, I keep replaying our last conversation. How do I stop? — Stuck on Repeat",
    reply: "Sweetheart, replaying it won't rewrite it. Let yourself feel it once, fully, then put the record away.",
  },
  {
    letter: "Dear Lovesick, is it too soon to say I love you? — Fast Falling",
    reply: "There's no clock on the heart. Say it when it's true, not when it's 'time.'",
  },
  {
    letter: "Dear Lovesick, how do I know if it's real or just infatuation? — Confused in Room 3",
    reply: "Infatuation wants an audience. Love wants you at your worst, no cameras rolling.",
  },
]

function Advice({ onClose }: { onClose: () => void }) {
  const [idx, setIdx] = useState(0)
  const go = (dir: number) => setIdx((i) => (i + dir + ADVICE.length) % ADVICE.length)
  return (
    <Shell eyebrow="Newspaper" masthead="Dear Lovesick" onClose={onClose}>
      <p className="mb-2.5 text-left text-[13px] italic leading-[1.6]" style={{ color: TEXT_2 }}>
        {ADVICE[idx].letter}
      </p>
      <p
        className="text-left text-[22px] leading-[1.4]"
        style={{ fontFamily: "var(--font-caveat), cursive", color: "#8C1250" }}
      >
        {ADVICE[idx].reply}
      </p>
      <div className="mt-5 flex justify-between">
        <button
          onClick={() => go(-1)}
          className="rounded-full px-[22px] py-3 text-[13px] font-semibold"
          style={{ border: "1px solid rgba(58,20,40,0.15)", color: TEXT_1 }}
        >
          ← Prev
        </button>
        <button
          onClick={() => go(1)}
          className="rounded-full px-[22px] py-3 text-[13px] font-semibold"
          style={{ border: "1px solid rgba(58,20,40,0.15)", color: TEXT_1 }}
        >
          Next →
        </button>
      </div>
    </Shell>
  )
}

/* ---------- Jukebox playlist ---------- */
function Playlist({ onClose }: { onClose: () => void }) {
  const tracks = [
    { n: "01", t: "Say You'll Stay" },
    { n: "02", t: "Falling For Fiction" },
    { n: "03", t: "Room 3 (Heartbreak Hotel)" },
  ]
  return (
    <Shell eyebrow="Jukebox" title="Matters of the Heart" onClose={onClose}>
      {tracks.map((tr) => (
        <div
          key={tr.n}
          className="mb-2.5 flex items-center gap-3 rounded-xl px-4 py-3 text-left"
          style={{ background: "rgba(255,46,139,0.08)" }}
        >
          <span className="w-5 font-[family-name:var(--font-unbounded)] text-[13px] font-bold" style={{ color: PINK_D }}>
            {tr.n}
          </span>
          <span className="text-[13px]" style={{ color: TEXT_1 }}>
            {tr.t}
            <small className="block text-[11px]" style={{ color: TEXT_2 }}>
              Lovesick Mandi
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

/* ---------- Heart mirror quiz ---------- */
const QUESTIONS = [
  {
    q: "A good day means someone:",
    opts: ["Told you they loved you", "Did something thoughtful without asking", "Spent uninterrupted time with you"],
  },
  {
    q: "Your ideal date:",
    opts: [
      "A long letter or playlist made just for you",
      "A home-cooked meal, just the two of you",
      "Getting ready together, no big plans",
    ],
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
    <Shell eyebrow="Heart Mirror" title="What's Your Love Language?" onClose={onClose}>
      {idx >= QUESTIONS.length ? (
        <>
          <p className="mb-4 text-sm" style={{ color: TEXT_2 }}>
            Your love language is <strong style={{ color: PINK_D }}>Words &amp; Quality Time</strong> — you fall for
            people who show up and mean it.
          </p>
          <button
            onClick={() => setIdx(0)}
            className="rounded-full px-[22px] py-3 text-[13px] font-bold text-white"
            style={{ background: PINK }}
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
                  border: `1px solid ${isPicked ? PINK : "rgba(58,20,40,0.15)"}`,
                  background: isPicked ? PINK : "rgba(255,46,139,0.05)",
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

/* ---------- Fortune machine game ---------- */
const FORTUNES = [
  "Someone is thinking about you right now.",
  "A message you're waiting for is closer than you think.",
  "Your heart is about to get braver.",
  "The right one won't make you guess.",
  "An old chapter closes so a better one can open.",
  "You're about to fall for someone new — maybe yourself.",
]

function Fortune({ onClose }: { onClose: () => void }) {
  const [current, setCurrent] = useState<string | null>(null)
  const [collected, setCollected] = useState<Set<number>>(new Set())

  const pull = () => {
    const i = Math.floor(Math.random() * FORTUNES.length)
    setCurrent(FORTUNES[i])
    setCollected((prev) => {
      const next = new Set(prev)
      next.add(i)
      return next
    })
  }

  const allDone = collected.size === FORTUNES.length

  return (
    <Shell eyebrow="Fortune Machine" title="Love Fortune" onClose={onClose}>
      <div
        className="mb-4 flex min-h-[90px] items-center justify-center rounded-2xl px-[18px] py-[18px] text-center text-2xl"
        style={{
          background: "linear-gradient(160deg, #FFE0EE, #FFF0F6)",
          border: `2px dashed ${PINK}`,
          fontFamily: "var(--font-caveat), cursive",
          color: "#8C1250",
        }}
      >
        {current ?? "Pull the lever to reveal your fortune..."}
      </div>

      <div className="mb-[18px] flex flex-wrap justify-center gap-2">
        {FORTUNES.map((_, i) => {
          const got = collected.has(i)
          return (
            <div
              key={i}
              className="rounded-full px-3 py-1.5 text-[11px]"
              style={{
                background: got ? PINK : "rgba(255,46,139,0.1)",
                color: got ? "#fff" : TEXT_2,
              }}
            >
              {got ? "★" : "?"}
            </div>
          )
        })}
      </div>

      <button
        onClick={pull}
        className="rounded-full px-[22px] py-3 text-[13px] font-bold text-white"
        style={{ background: PINK }}
      >
        {allDone ? "You've collected them all!" : "Pull the Lever"}
      </button>
    </Shell>
  )
}

/* ---------- Router ---------- */
export function LovesickModals({ active, onClose }: { active: HotspotType | null; onClose: () => void }) {
  if (!active) return null
  if (active === "advice") return <Advice onClose={onClose} />
  if (active === "playlist") return <Playlist onClose={onClose} />
  if (active === "quiz") return <Quiz onClose={onClose} />
  if (active === "game") return <Fortune onClose={onClose} />
  return null
}
