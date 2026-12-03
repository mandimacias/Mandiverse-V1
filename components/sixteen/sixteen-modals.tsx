"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { X } from "lucide-react"
import type { HotspotType } from "./sixteen-scene"
import { PLAYLIST_EVENT } from "./world-music"

const PINK = "#FF8FD4"
const PINK_D = "#E656B0"
const TEXT_1 = "#3A2734"
const TEXT_2 = "#8A6E7A"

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
      style={{ background: "rgba(58,39,52,0.55)", backdropFilter: "blur(10px)" }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative max-h-[80vh] w-[min(460px,88vw)] overflow-y-auto rounded-3xl p-8 text-center"
        style={{ background: "rgba(255,247,250,0.98)", color: TEXT_1 }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute right-[18px] top-[18px] flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-black/5"
          style={{ border: "1px solid rgba(58,39,52,0.15)", color: TEXT_1 }}
        >
          <X size={15} />
        </button>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: PINK_D }}>
          {eyebrow}
        </p>
        <h2 className="mb-[18px] font-[family-name:var(--font-unbounded)] text-[26px] font-extrabold" style={{ color: TEXT_1 }}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}

/* ---------- Diary ---------- */
const DIARY = [
  {
    date: "March 3rd",
    text: "Today felt like the beginning of something. I don't know what yet, but I can feel it — like the whole world is about to open up.",
  },
  {
    date: "March 9th",
    text: "I made a wish tonight and didn't tell anyone what it was. If I say it out loud it might not come true.",
  },
  {
    date: "March 14th",
    text: "Everyone keeps saying to grow up faster. I don't want to. I just want to stay right here a little longer.",
  },
]

function Diary({ onClose }: { onClose: () => void }) {
  const [idx, setIdx] = useState(0)
  const go = (dir: number) => setIdx((i) => (i + dir + DIARY.length) % DIARY.length)
  return (
    <Shell eyebrow="Diary" title="Dear Diary..." onClose={onClose}>
      <div className="mb-1.5 text-left text-[13px]" style={{ color: TEXT_2 }}>
        {DIARY[idx].date}
      </div>
      <div
        className="min-h-[160px] text-left text-[22px] leading-[1.5]"
        style={{ fontFamily: "var(--font-caveat), cursive", color: "#5A3A46" }}
      >
        {DIARY[idx].text}
      </div>
      <div className="mt-5 flex justify-between">
        <button
          onClick={() => go(-1)}
          className="rounded-full px-[22px] py-3 text-[13px] font-semibold"
          style={{ border: "1px solid rgba(58,39,52,0.15)", color: TEXT_1 }}
        >
          ← Prev
        </button>
        <button
          onClick={() => go(1)}
          className="rounded-full px-[22px] py-3 text-[13px] font-semibold"
          style={{ border: "1px solid rgba(58,39,52,0.15)", color: TEXT_1 }}
        >
          Next →
        </button>
      </div>
    </Shell>
  )
}

/* ---------- Playlist ---------- */
function Playlist({ onClose }: { onClose: () => void }) {
  const tracks = [
    { n: "01", t: "Shut Your Mouth", id: "1Wdhp5EnmDDMAsg2J7ROJJ" },
    { n: "02", t: "Groupie", id: "2cUxKbmQRo3m9oab2dzLra" },
    { n: "03", t: "Make Me Your Star", id: "0f7MBV6WN8t30Anj6iiRRm" },
  ]

  useEffect(() => {
    window.dispatchEvent(new CustomEvent(PLAYLIST_EVENT, { detail: true }))
    return () => {
      window.dispatchEvent(new CustomEvent(PLAYLIST_EVENT, { detail: false }))
    }
  }, [])

  return (
    <Shell eyebrow="Speaker" title="Sixteen's Playlist" onClose={onClose}>
      {tracks.map((tr) => (
        <div key={tr.n} className="mb-3 text-left">
          <div className="mb-1.5 flex items-center gap-2">
            <span className="font-[family-name:var(--font-unbounded)] text-[13px] font-bold" style={{ color: PINK_D }}>
              {tr.n}
            </span>
            <span className="text-[13px] font-semibold" style={{ color: TEXT_1 }}>
              {tr.t}
            </span>
          </div>
          <iframe
            title={tr.t}
            src={`https://open.spotify.com/embed/track/${tr.id}?utm_source=generator`}
            width="100%"
            height={152}
            frameBorder="0"
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            style={{ borderRadius: 12 }}
          />
        </div>
      ))}
    </Shell>
  )
}

/* ---------- Quiz ---------- */
const QUIZ = [
  {
    q: "Friday night, no plans yet. You:",
    opts: ["Blast music and dance around your room", "Call your best friend immediately", "Journal about your feelings first"],
  },
  {
    q: "Your dream stage moment:",
    opts: ["Sold-out arena, pure chaos", "Cozy acoustic set, just you and a guitar", "Dancing under string lights with friends"],
  },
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
    <Shell eyebrow="Wall Poster" title="Which Icon Is Your Vibe?" onClose={onClose}>
      {idx >= QUIZ.length ? (
        <>
          <p className="mb-4 text-sm leading-relaxed" style={{ color: TEXT_2 }}>
            You&apos;re STARLIGHT energy — big dreams, bigger heart, always chasing the magic.
          </p>
          <button
            onClick={() => setIdx(0)}
            className="rounded-full px-6 py-3 text-[13px] font-bold"
            style={{ background: PINK, color: TEXT_1 }}
          >
            Retake Quiz
          </button>
        </>
      ) : (
        <>
          <p className="mb-4 text-sm" style={{ color: TEXT_2 }}>
            {QUIZ[idx].q}
          </p>
          {QUIZ[idx].opts.map((o) => {
            const isPicked = picked === o
            return (
              <button
                key={o}
                onClick={() => choose(o)}
                className="mb-2.5 block w-full rounded-xl px-4 py-[13px] text-left text-sm transition-colors"
                style={{
                  border: `1px solid ${isPicked ? PINK : "rgba(58,39,52,0.15)"}`,
                  background: isPicked ? PINK : "rgba(255,143,212,0.06)",
                  color: TEXT_1,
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

/* ---------- Teddy bear memory game ---------- */
const MEM_ICONS = ["⭐", "💕", "🧸", "🎀", "☁️", "✨"]

type Card = { id: number; icon: string; flipped: boolean; matched: boolean }

function shuffled(): Card[] {
  return [...MEM_ICONS, ...MEM_ICONS]
    .map((icon, i) => ({ id: i, icon, flipped: false, matched: false }))
    .sort(() => Math.random() - 0.5)
    .map((c, i) => ({ ...c, id: i }))
}

function MemoryGame({ onClose }: { onClose: () => void }) {
  const [cards, setCards] = useState<Card[]>(() => shuffled())
  const [flipped, setFlipped] = useState<number[]>([])
  const [moves, setMoves] = useState(0)
  const [lock, setLock] = useState(false)

  const matchedCount = useMemo(() => cards.filter((c) => c.matched).length, [cards])
  const won = matchedCount === cards.length

  const reset = useCallback(() => {
    setCards(shuffled())
    setFlipped([])
    setMoves(0)
    setLock(false)
  }, [])

  const flip = (i: number) => {
    if (lock || cards[i].flipped || cards[i].matched) return
    const next = cards.map((c, ci) => (ci === i ? { ...c, flipped: true } : c))
    setCards(next)
    const nf = [...flipped, i]
    setFlipped(nf)

    if (nf.length === 2) {
      setMoves((m) => m + 1)
      setLock(true)
      const [a, b] = nf
      if (next[a].icon === next[b].icon) {
        setTimeout(() => {
          setCards((cs) => cs.map((c, ci) => (ci === a || ci === b ? { ...c, matched: true } : c)))
          setFlipped([])
          setLock(false)
        }, 350)
      } else {
        setTimeout(() => {
          setCards((cs) => cs.map((c, ci) => (ci === a || ci === b ? { ...c, flipped: false } : c)))
          setFlipped([])
          setLock(false)
        }, 700)
      }
    }
  }

  return (
    <Shell eyebrow="Teddy Bear" title="Match & Cuddle" onClose={onClose}>
      <div className="mb-3.5 text-[13px]" style={{ color: TEXT_2 }}>
        {won ? `You matched them all in ${moves} moves! 🧸` : `Moves: ${moves}`}
      </div>
      <div className="mx-auto mb-[18px] grid max-w-[340px] grid-cols-4 gap-2.5">
        {cards.map((c, i) => {
          const show = c.flipped || c.matched
          return (
            <button
              key={c.id}
              onClick={() => flip(i)}
              className="flex aspect-square items-center justify-center rounded-xl text-[26px] transition-transform active:scale-95"
              style={{
                background: c.matched ? "#FFE0F0" : show ? "#FFF0F8" : PINK,
                border: show ? `2px solid ${PINK}` : "none",
                opacity: c.matched ? 0.55 : 1,
                cursor: c.matched ? "default" : "pointer",
              }}
              aria-label={show ? c.icon : "Hidden card"}
            >
              {show ? c.icon : ""}
            </button>
          )
        })}
      </div>
      <button
        onClick={reset}
        className="rounded-full px-[22px] py-3 text-[13px] font-bold"
        style={{ background: PINK, color: TEXT_1 }}
      >
        Restart
      </button>
    </Shell>
  )
}

export function SixteenModals({ active, onClose }: { active: HotspotType | null; onClose: () => void }) {
  if (!active) return null
  if (active === "diary") return <Diary onClose={onClose} />
  if (active === "playlist") return <Playlist onClose={onClose} />
  if (active === "quiz") return <Quiz onClose={onClose} />
  if (active === "game") return <MemoryGame onClose={onClose} />
  return null
}
