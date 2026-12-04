"use client"

import { useEffect, useState } from "react"
import Image from "next/image"
import { ArrowLeft, Heart, MessageCircleHeart, RotateCcw, Sparkles, Star, X } from "lucide-react"

const INK = "#4A2E3B"
const INK_SOFT = "#8A6676"
const PINK = "#FF8FD4"
const PINK_DEEP = "#E656B0"
const PAPER = "#FFFDF8"

const hand = { fontFamily: "var(--font-caveat), cursive" }

type Archetype = "A" | "B" | "C" | "D"
const LETTERS: Archetype[] = ["A", "B", "C", "D"]

const QUESTIONS: { q: string; answers: [string, string, string, string] }[] = [
  {
    q: "It's your first day at the Pointe Program. What's in your bag?",
    answers: [
      "My good luck charm. I'm NOT risking it.",
      "Extra dance shoes and my rehearsal schedule.",
      "Lip gloss, snacks and my favorite accessories.",
      "Headphones and a slightly questionable amount of confidence.",
    ],
  },
  {
    q: "Blaire and Anya start whispering after your rehearsal. What do you do?",
    answers: [
      "Overthink everything and write about it in my diary.",
      "Use it as motivation to nail my next performance.",
      "Text my best friend every single detail.",
      "Smile at them. Let them wonder why.",
    ],
  },
  {
    q: "Justin texts you completely out of nowhere. What's your next move?",
    answers: [
      "Analyze every punctuation mark. Obviously.",
      "Finish practicing before responding.",
      "Call my bestie for an emergency texting consultation.",
      "Reply whenever I feel like it.",
    ],
  },
  {
    q: "Rehearsal gets canceled! How are you spending your afternoon?",
    answers: [
      "Cuddling my fur baby and crafting.",
      "Practicing my routine at home.",
      "Meeting my bestie for sweet treats and a gossip session.",
      "Going on a spontaneous adventure.",
    ],
  },
  {
    q: "Moody appears in your bedroom just as Mama D is coming upstairs. You…",
    answers: [
      "Hide Moody in my closet and pretend everything is normal.",
      "Quickly come up with an elaborate distraction.",
      "Text my bestie because I desperately need backup.",
      "Tell Moody to figure it out. She's the one who showed up!",
    ],
  },
  {
    q: "A mysterious purple spiral appears in the rehearsal mirror. What's your instinct?",
    answers: [
      "Hold my good luck charm close and make a wish.",
      "Study the mirror and investigate what's happening.",
      "Leave immediately and call my best friend.",
      "Step closer. This could be the adventure of a lifetime.",
    ],
  },
  {
    q: "Miss Pointe announces a surprise solo audition. How do you prepare?",
    answers: [
      "Hug Flower and give myself a little pep talk.",
      "Rehearse until I know every single count.",
      "Call my bestie for encouragement and plan my audition outfit.",
      "Put my own spin on the routine and make it unforgettable.",
    ],
  },
  {
    q: "Mama D asks what you want most in the whole world. You say…",
    answers: [
      "To make all my childhood dreams come true.",
      "To accomplish everything I've worked so hard for.",
      "To make unforgettable memories with the people I love.",
      "To live a life that nobody else could write for me.",
    ],
  },
]

const RESULTS: Record<
  Archetype,
  { title: string; body: string; accessory: string; message: string; accent: string; tint: string; Icon: typeof Heart }
> = {
  A: {
    title: "The Forever Dreamer",
    body: "You're a Sixteen at heart! You're sentimental, imaginative and a believer in impossible things. You find magic in ordinary moments and refuse to give up on your childhood dreams. Never let growing up get in the way of believing in a little magic.",
    accessory: "A lucky teddy bear.",
    message: "OMG, we're literally twins. Flower officially approves of you! ♡",
    accent: PINK_DEEP,
    tint: "rgba(255,143,212,0.16)",
    Icon: Heart,
  },
  B: {
    title: "The Pointe Princess",
    body: "You're ambitious, dedicated and a little competitive. You know exactly what you want, and you're willing to work for it. You don't just dream about your moment in the spotlight — you rehearse for it. Blaire and Anya might want to watch their backs.",
    accessory: "Your trusty rehearsal bag.",
    message: "Remind me NEVER to audition after you. Seriously.",
    accent: "#C9922E",
    tint: "rgba(232,180,76,0.16)",
    Icon: Star,
  },
  C: {
    title: "The Sweetheart Socialite",
    body: "You're everyone's favorite bestie! You're loyal, thoughtful and always ready for an emergency gossip session. You believe the best memories are made with your favorite people, and no group chat is complete without you. You're the friend who shows up with snacks, advice and the perfect playlist.",
    accessory: "Your phone, fully charged for emergency bestie calls.",
    message: "Okay, you're officially my emergency contact. No take-backs! ♡",
    accent: "#E0567F",
    tint: "rgba(240,107,168,0.14)",
    Icon: MessageCircleHeart,
  },
  D: {
    title: "The Beautiful Rebel",
    body: "You march to the beat of your own playlist. You're bold, spontaneous and totally unbothered by what anyone thinks. You don't wait for permission to have an adventure — you just step through the mirror. Rules? You'd rather rewrite them.",
    accessory: "Headphones.",
    message: "Don't tell Mama D, but I kind of want to be you when I grow up.",
    accent: "#8B6BD0",
    tint: "rgba(155,123,216,0.15)",
    Icon: Sparkles,
  },
}

function scoreAnswers(answers: Archetype[]): Archetype {
  const counts: Record<Archetype, number> = { A: 0, B: 0, C: 0, D: 0 }
  for (const a of answers) counts[a]++
  const top = Math.max(...Object.values(counts))
  const tied = LETTERS.filter((l) => counts[l] === top)
  if (tied.length === 1) return tied[0]
  // Tiebreaker: Question 8 first, then work backward through earlier answers.
  for (let i = answers.length - 1; i >= 0; i--) {
    if (tied.includes(answers[i])) return answers[i]
  }
  return tied[0]
}

const paperStyle: React.CSSProperties = {
  backgroundColor: PAPER,
  backgroundImage: [
    "linear-gradient(90deg, transparent 46px, rgba(230,86,176,0.35) 46px, rgba(230,86,176,0.35) 48px, transparent 48px)",
    "repeating-linear-gradient(180deg, transparent 0 31px, rgba(120,160,210,0.22) 31px 32px)",
  ].join(","),
  color: INK,
}

function ProgressHearts({ filled, current }: { filled: number; current: number }) {
  return (
    <div className="flex items-center justify-center gap-1.5" aria-label={`Question ${current + 1} of 8`}>
      {QUESTIONS.map((_, i) => (
        <Heart
          key={i}
          size={20}
          aria-hidden="true"
          className="transition-all duration-300"
          style={{
            color: i < filled ? PINK_DEEP : "rgba(230,86,176,0.4)",
            fill: i < filled ? PINK : "transparent",
            transform: i === current ? "scale(1.2)" : "scale(1)",
          }}
        />
      ))}
    </div>
  )
}

function FlowerSticker({ size, className, rotate = -8 }: { size: number; className?: string; rotate?: number }) {
  return (
    <div
      className={`pointer-events-none shrink-0 ${className ?? ""}`}
      style={{ width: size, height: size, transform: `rotate(${rotate}deg)`, filter: "drop-shadow(0 3px 4px rgba(74,46,59,0.18))" }}
    >
      <Image src="/sixteen/flower-sticker.png" alt="Flower, Sixteen's teddy bear" width={512} height={512} loading="eager" className="h-full w-full" />
    </div>
  )
}

// Caveat has no "♡" glyph and fallback fonts vary by device, so hearts are drawn as icons.
function WithHearts({ text }: { text: string }) {
  return (
    <>
      {text.split("♡").map((part, i) => (
        <span key={i}>
          {i > 0 && (
            <Heart
              aria-hidden="true"
              className="inline-block align-[-0.1em]"
              style={{ width: "0.8em", height: "0.8em", fill: "currentColor" }}
            />
          )}
          {part}
        </span>
      ))}
    </>
  )
}

export function PointeQuiz({ onClose }: { onClose: () => void }) {
  const [phase, setPhase] = useState<"intro" | "questions" | "result">("intro")
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Archetype[]>([])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onClose])

  const goTo = (target: number) => {
    setStep(Math.max(0, Math.min(target, QUESTIONS.length - 1)))
  }

  const pick = (letter: Archetype) => {
    const answered = step
    setAnswers((prev) => [...prev.slice(0, answered), letter])
    if (answered < QUESTIONS.length - 1) goTo(answered + 1)
  }

  const restart = () => {
    setAnswers([])
    goTo(0)
    setPhase("questions")
  }

  const isLast = step === QUESTIONS.length - 1
  const result = phase === "result" ? RESULTS[scoreAnswers(answers)] : null

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center px-4"
      style={{ background: "rgba(58,39,52,0.55)", backdropFilter: "blur(10px)" }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pointe-quiz-title"
    >
      <div
        className="relative max-h-[90vh] w-[min(640px,94vw)] overflow-y-auto rounded-2xl pb-8 pl-14 pr-6 pt-10 shadow-2xl sm:pr-10"
        style={paperStyle}
      >
        <button
          onClick={onClose}
          aria-label="Close quiz"
          className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFFDF8] transition-colors hover:bg-[#FFE6F4]"
          style={{ border: "1px solid rgba(74,46,59,0.18)", color: INK }}
        >
          <X size={15} />
        </button>

        {phase === "intro" && (
          <section className="animate-in fade-in zoom-in-95 flex flex-col items-center gap-4 text-center duration-500">
            <FlowerSticker size={132} className="mt-1" />
            <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: PINK_DEEP }}>
              A very unofficial personality quiz by Sixteen Mandi
            </p>
            <h2
              id="pointe-quiz-title"
              className="text-balance text-5xl font-bold leading-none sm:text-6xl"
              style={{ ...hand, color: INK }}
            >
              Would You Survive the Pointe Program?{" "}
              <span style={{ color: PINK_DEEP }}>
                <WithHearts text="♡" />
              </span>
            </h2>
            <div className="flex max-w-md flex-col gap-3 text-left text-[15px] leading-relaxed" style={{ color: INK }}>
              <p className="text-2xl" style={hand}>
                Hi Traveler!!
              </p>
              <p>
                So you think you have what it takes to survive the Pointe Program? Between endless rehearsals, Blaire
                and Anya&apos;s unnecessary drama, my very complicated (and currently nonexistent) love life, and a few
                secrets I absolutely cannot tell Mama D, it&apos;s basically a full-time job being me.
              </p>
              <p>Grab your good luck charm and find out where you&apos;d fit into my world!</p>
              <p className="text-2xl" style={{ ...hand, color: PINK_DEEP }}>
                XOXO, Sixteen
              </p>
            </div>
            <button
              onClick={() => setPhase("questions")}
              className="mt-2 rounded-full px-8 py-3.5 text-2xl font-bold transition-transform hover:-rotate-1 hover:scale-105"
              style={{ ...hand, background: PINK, color: INK, border: `2px solid ${INK}`, boxShadow: `3px 3px 0 ${INK}` }}
            >
              <WithHearts text="Let's Find Out! ♡" />
            </button>
          </section>
        )}

        {phase === "questions" && (
          <section className="flex flex-col gap-5">
            <div className="flex items-center justify-between gap-3 pr-8">
              <button
                onClick={() => goTo(step - 1)}
                disabled={step === 0}
                className="flex items-center gap-1 text-sm font-semibold transition-opacity disabled:opacity-0"
                style={{ color: INK_SOFT }}
              >
                <ArrowLeft size={14} aria-hidden="true" />
                Back
              </button>
              <ProgressHearts filled={answers.length} current={step} />
              <span className="text-xl" style={{ ...hand, color: INK_SOFT }}>
                {step + 1}/8
              </span>
            </div>

            <div key={step} className="animate-in fade-in slide-in-from-right-6 flex flex-col gap-5 duration-300">
              <h2
                id="pointe-quiz-title"
                className="text-pretty text-3xl font-bold leading-tight sm:text-4xl"
                style={{ ...hand, color: INK }}
              >
                {QUESTIONS[step].q}
              </h2>

              <ul className="flex flex-col gap-3">
                {QUESTIONS[step].answers.map((text, i) => {
                  const letter = LETTERS[i]
                  const selected = answers[step] === letter
                  return (
                    <li key={letter}>
                      <button
                        onClick={() => pick(letter)}
                        aria-pressed={selected}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-[15px] leading-snug transition-all duration-200 hover:-translate-y-0.5"
                        style={{
                          transform: `rotate(${i % 2 === 0 ? -0.6 : 0.6}deg)`,
                          background: selected ? PINK : "rgba(255,255,255,0.85)",
                          border: `2px ${selected ? "solid" : "dashed"} ${selected ? INK : "rgba(230,86,176,0.45)"}`,
                          boxShadow: selected ? `3px 3px 0 ${INK}` : "0 2px 6px rgba(74,46,59,0.08)",
                          color: INK,
                          fontWeight: selected ? 600 : 500,
                        }}
                      >
                        <span
                          aria-hidden="true"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-2xl font-bold"
                          style={{ ...hand, background: selected ? PAPER : "rgba(255,143,212,0.2)", color: PINK_DEEP }}
                        >
                          {letter}
                        </span>
                        {text}
                      </button>
                    </li>
                  )
                })}
              </ul>

              {isLast && (
                <button
                  onClick={() => setPhase("result")}
                  disabled={answers.length < QUESTIONS.length}
                  className="self-center rounded-full px-8 py-3.5 text-2xl font-bold transition-all hover:scale-105 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100"
                  style={{ ...hand, background: PINK, color: INK, border: `2px solid ${INK}`, boxShadow: `3px 3px 0 ${INK}` }}
                >
                  <WithHearts text="Reveal My Destiny! ♡" />
                </button>
              )}
            </div>

            <FlowerSticker size={72} rotate={10} className="self-end opacity-90" />
          </section>
        )}

        {phase === "result" && result && (
          <section
            className="animate-in fade-in zoom-in-95 flex flex-col items-center gap-4 text-center duration-500"
            aria-live="polite"
          >
            <p className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: result.accent }}>
              Your Pointe Program destiny
            </p>
            <div
              className="flex h-16 w-16 items-center justify-center rounded-full"
              style={{ background: result.tint, border: `2px dashed ${result.accent}` }}
            >
              <result.Icon size={28} aria-hidden="true" style={{ color: result.accent, fill: result.tint }} />
            </div>
            <h2
              id="pointe-quiz-title"
              className="text-balance text-5xl font-bold leading-none sm:text-6xl"
              style={{ ...hand, color: result.accent }}
            >
              {result.title}
            </h2>
            <p className="max-w-md text-pretty text-[15px] leading-relaxed" style={{ color: INK }}>
              {result.body}
            </p>
            <p
              className="rounded-lg px-4 py-2 text-sm font-semibold"
              style={{ background: result.tint, color: INK, transform: "rotate(-1deg)" }}
            >
              Signature accessory: <span className="font-normal">{result.accessory}</span>
            </p>

            <figure
              className="relative mt-2 flex w-full max-w-md items-center gap-3 rounded-xl p-4 text-left"
              style={{ background: "rgba(255,255,255,0.85)", border: `2px solid ${INK}`, boxShadow: `4px 4px 0 ${INK}` }}
            >
              <FlowerSticker size={64} rotate={-6} className="shrink-0" />
              <div className="flex flex-col gap-1">
                <figcaption className="text-xs font-bold uppercase tracking-[0.14em]" style={{ color: PINK_DEEP }}>
                  Message from Sixteen
                </figcaption>
                <blockquote className="text-2xl leading-tight" style={{ ...hand, color: INK }}>
                  <WithHearts text={`"${result.message}"`} />
                </blockquote>
              </div>
            </figure>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={restart}
                className="flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold transition-transform hover:scale-105"
                style={{ background: PINK, color: INK, border: `2px solid ${INK}` }}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Retake Quiz
              </button>
              <button
                onClick={onClose}
                className="rounded-full px-5 py-2.5 text-sm font-bold transition-colors hover:bg-[#FFE6F4]"
                style={{ color: INK, border: `2px solid ${INK}` }}
              >
                Back to Sixteen&apos;s room
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
