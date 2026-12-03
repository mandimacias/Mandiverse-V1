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
type DiaryEntry = {
  title: string
  date: string
  body: string[]
  signoff: string[]
  ps?: string[]
}

const DIARY: DiaryEntry[] = [
  {
    title: "Apparently, I'm Not Taking This Seriously Enough",
    date: "November 4, 2026 · Wednesday · 10:43 PM",
    body: [
      "Miss Pointe pulled me aside after rehearsal today and told me that having potential and living up to it are two very different things.",
      "Like, okay??? Good evening to you too.",
      "Blaire and Anya were conveniently stretching within hearing distance. I'm pretty sure Blaire smiled. Chey says I'm being paranoid, but Chey also thinks Justin looks at everybody the way he looks at me, so her judgment is questionable.",
      "Speaking of Justin, he held the door open for me today. Our hands almost touched. I've decided not to make a big deal about it, which is why I've only told Chey, and now you.",
      "I forgot to bring Flower in my dance bag today. I NEVER forget Flower. She's been my good luck charm for as long as I can remember, so I'm choosing to blame today's disastrous rehearsal on her absence.",
      "Mama D says my talent doesn't disappear just because I leave my teddy bear at home.",
      "She's probably right, but why risk it???",
      "I wish being good at something didn't come with the constant fear of not being good enough.",
      "Anyway, tomorrow I'm bringing Flower and practicing until my choreo is perfect.",
      "Blaire can smile all she wants.",
    ],
    signoff: ["Forever,", "Sixteen ♡"],
  },
  {
    title: "Moody Is Officially Banned From My Bedroom",
    date: "November 12, 2026 · Thursday · 11:17 PM",
    body: [
      "Moody was in my room again.",
      "WITHOUT KNOCKING.",
      "She picked up my rehearsal schedule and asked why I was working so hard to impress people I don't even like.",
      "I told her she wouldn't understand because she doesn't believe in anything.",
      "She said, “I believe in boundaries. And you desperately need some.”",
      "Whatever that means.",
      "Then she picked up Flower and made a comment about me still carrying around a teddy bear at sixteen.",
      "UM. She's a good luck charm. There's a difference…",
      "The weirdest part was that Moody knew exactly where Flower's little worn-out spots were without even looking. She held her for a second before putting her back on my bed.",
      "Sometimes I wonder if Moody remembers being me.",
      "Meanwhile, Lovesick has decided that Justin holding the door open for me is the beginning of our epic love story. She made me an entire playlist called When He Finally Realizes.",
      "Finally, someone with a little optimism around here…",
    ],
    signoff: ["Forever,", "Sixteen ♡"],
  },
  {
    title: "Happy Birthday to Me... Again?",
    date: "November 25, 2026 · Wednesday · 11:59 PM",
    body: [
      "Today is our birthday!",
      "Well, technically Mandi's birthday. But if we're all versions of her, doesn't that mean it's mine too?",
      "Being forever sixteen makes birthdays unnecessarily complicated.",
      "Mama D made sure I woke up to birthday decorations. I swear she somehow makes every birthday feel just as magical as the last one.",
      "Chey brought me a cupcake with pink frosting after rehearsal. Anya wished me a happy birthday, and Blaire said she didn't realize it was today…",
      "Which is interesting considering I mentioned it approximately seventeen times this week.",
      "AND THEN...",
      "Justin texted me.",
      "HE TEXTED ME.",
      "It was just “happy birthday!!” but please take note of the TWO exclamation points.",
      "Lovesick and I spent twenty minutes drafting a response. Moody told me to just say thank you. Midnight suggested throwing a birthday party that would violate at least three of Miss Pointe's rules.",
      "When Mandi blew out her candles, I closed my eyes too. I held Flower extra tight and made my wish.",
      "Actually, I made three.",
      "One for the Pointe Program.\nOne for Justin.\nAnd one that I'm keeping between me and Flower.",
    ],
    signoff: ["Forever,", "Sixteen ♡"],
    ps: ["Layla wore a birthday hat for approximately four seconds before attempting to eat it."],
  },
  {
    title: "I Am NEVER Falling in Love Again",
    date: "December 2, 2026 · Wednesday · 9:36 PM",
    body: [
      "I would like to formally resign from having feelings.",
      "Today I saw Blaire talking to Justin outside the rehearsal hall. Anya was standing next to them, and they were all laughing.",
      "WHAT COULD POSSIBLY BE THAT FUNNY???",
      "Chey told me not to jump to conclusions, so naturally I jumped to approximately forty-seven.",
      "I was so distracted during rehearsal that I completely messed up my counts.",
      "Miss Pointe stopped the music in front of everyone. It was humiliating…",
      "When Mama D picked me up, I told her everything. She reminded me that no boy should ever make me forget why I walked into that rehearsal room in the first place.",
      "Ugh. Moms and their inconvenient wisdom.",
      "Justin did ask if I was okay after rehearsal, though. So obviously there's still hope.",
      "Tonight it's just me, Layla, and a very depressing playlist.",
      "Tomorrow, I'm going to focus on myself.",
      "Unless Justin texts me.",
    ],
    signoff: ["Forever,", "Sixteen ♡"],
  },
  {
    title: "Something Is Happening Behind the Mirror",
    date: "December 8, 2026 · Tuesday · 12:08 AM",
    body: [
      "Something really strange happened at the Pointe Program yesterday.",
      "I stayed late to practice. While I was standing in front of the mirror, I noticed something purple flickering in the reflection…",
      "Except there was nothing behind me.",
      "For a second, I swear my reflection wasn't wearing what I was wearing. She had glowy skin, and the expression on her face looked suspiciously familiar.",
      "Then the lights flickered, and everything went back to normal.",
      "When I told Moody about it, she stopped what she was doing.",
      "She asked me exactly which mirror it was, what time it happened, and whether anyone else had seen it.",
      "Then she told me not to go looking for it again.",
      "Which is a ridiculous thing to tell someone if you don't want them to go looking for it again.",
      "Midnight thinks the boundaries between our worlds might be getting thinner. Lovesick thinks it's a sign from the universe.",
      "I'm starting to think everyone knows something I don't.",
      "I've drawn the little symbol I saw in the mirror at the bottom of this page so I don't forget it.",
      "🌀",
    ],
    signoff: ["Forever,", "Sixteen ♡"],
  },
  {
    title: "Promise Me We'll Never Grow Up",
    date: "December 15, 2026 · Tuesday · 11:56 PM",
    body: [
      "Today was one of those days where growing up felt like the saddest thing in the entire world.",
      "Miss Pointe reminded us that not everyone will get the opportunities they've been working toward. Blaire looked as confident as ever. Anya barely said anything.",
      "I wish someone could tell me that everything I'm doing is going to be worth it.",
      "That all the hours at the Pointe Program, the bruised toes, the missed sleepovers, and the embarrassing moments are going to mean something someday.",
      "When I got home, Mama D could immediately tell something was wrong. I don't know how moms do that.",
      "She sat with me and reminded me of the little girl who used to put on performances in the living room, with Flower sitting front row.",
      "Back then, I didn't care who was watching. I just loved performing.",
      "I miss that feeling sometimes.",
      "Later, Mandi came into my room and started looking through my old things. My dream journal, my concert tickets, and all the little notes I've written about who I want to become.",
      "She picked up Flower and held her against her chest.",
      "She said Flower had gotten her through some of the biggest moments of her life, too.",
      "For a second, it felt like I was looking at my future…",
      "I asked her if we ever become everything we dreamed of being.",
      "She smiled and said, “We're still working on it.”",
      "I don't know why, but that made me feel better.",
      "Lovesick helped me decorate for Christmas, Midnight put on music that was absolutely too loud, and Moody pretended she didn't want to participate before secretly fixing one of my decorations.",
      "Layla got tangled in a ribbon. Mama D made hot chocolate.",
      "For a little while, everything felt perfect.",
      "But before Mandi left, she told me something big was coming in January. Something that would change things for all of us.",
      "She wouldn't tell me what.",
      "More than anything, I hope that no matter how old Mandi gets, how many stages she performs on, or how many dreams she makes come true, she remembers the girl who dreamed them up in the first place.",
      "The girl who danced in her living room.\nThe girl who believed in impossible things.\nMe.",
    ],
    signoff: ["Forever and always,", "Sixteen ♡"],
    ps: ["Justin still hasn't asked me out. Maybe I'll put it on my Christmas list."],
  },
]

const INK = "#5A3A46"

function Diary({ onClose }: { onClose: () => void }) {
  const [idx, setIdx] = useState(0)
  const go = (dir: number) => setIdx((i) => (i + dir + DIARY.length) % DIARY.length)
  const entry = DIARY[idx]
  const handwriting = { fontFamily: "var(--font-caveat), cursive", color: INK }
  return (
    <Shell eyebrow="Sixteen's Secret Diary ♡" title="Dear Diary..." onClose={onClose}>
      <p className="-mt-2 mb-5 text-[12px] italic leading-relaxed" style={{ color: TEXT_2 }}>
        Property of Sixteen Mandi. If you&apos;re Blaire, Anya, or Moody, CLOSE THIS IMMEDIATELY.
      </p>

      <article
        key={idx}
        className="max-h-[42vh] overflow-y-auto rounded-2xl px-5 py-4 text-left"
        style={{ background: "rgba(255,143,212,0.08)", border: "1px solid rgba(230,86,176,0.18)" }}
        aria-live="polite"
      >
        <p className="text-[11px] font-bold uppercase tracking-[0.12em]" style={{ color: PINK_D }}>
          Entry {String(idx + 1).padStart(2, "0")}
        </p>
        <h3 className="mt-1 text-[16px] font-bold leading-snug text-pretty" style={{ color: TEXT_1 }}>
          {entry.title}
        </h3>
        <p className="mb-3 mt-1 text-[12px]" style={{ color: TEXT_2 }}>
          {entry.date}
        </p>

        <div className="flex flex-col gap-2 text-[20px] leading-[1.4]" style={handwriting}>
          <p>Dear Diary,</p>
          {entry.body.map((para, i) => (
            <p key={i} className="whitespace-pre-line">
              {para}
            </p>
          ))}
          <p className="mt-2">
            {entry.signoff[0]}
            <br />
            {entry.signoff[1]}
          </p>
          {entry.ps?.map((line, i) => (
            <p key={`ps-${i}`} className="text-[18px]">
              P.S. {line}
            </p>
          ))}
        </div>
      </article>

      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={() => go(-1)}
          className="rounded-full px-[22px] py-3 text-[13px] font-semibold"
          style={{ border: "1px solid rgba(58,39,52,0.15)", color: TEXT_1 }}
        >
          ← Prev
        </button>
        <span className="text-[12px] font-semibold" style={{ color: TEXT_2 }}>
          {idx + 1} / {DIARY.length}
        </span>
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
