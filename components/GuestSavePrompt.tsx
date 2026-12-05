"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Layers, Sparkles, Wand2, X } from "lucide-react";

interface GuestSavePromptProps {
  open: boolean;
  reason: string | null;
  onClose: () => void;
  onBeforeNavigate: () => void;
}

const PERKS = [
  { icon: Wand2, text: "Build avatars from scratch, every detail yours" },
  { icon: Layers, text: "Save unlimited versions and switch any time" },
  { icon: Sparkles, text: "Step into every world as your own persona" },
];

export default function GuestSavePrompt({
  open,
  reason,
  onClose,
  onBeforeNavigate,
}: GuestSavePromptProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const next = encodeURIComponent("/avatar");

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      aria-labelledby="guest-save-title"
      aria-describedby="guest-save-desc"
      className="m-auto w-[min(92vw,420px)] overflow-hidden rounded-3xl border border-white/70 bg-white/95 p-0 text-zinc-900 shadow-[0_30px_80px_rgba(32,26,56,0.28)] backdrop-blur-2xl backdrop:bg-zinc-950/40 backdrop:backdrop-blur-sm open:animate-in open:fade-in open:zoom-in-95"
    >
      <div className="relative flex flex-col gap-5 p-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 text-lime-300">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-[11px] font-bold tracking-wider text-purple-500 uppercase">
            You&apos;re exploring as a guest
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <h2
            id="guest-save-title"
            className="text-2xl font-black tracking-tight text-balance text-zinc-950"
          >
            Make an avatar that&apos;s actually you
          </h2>
          <p
            id="guest-save-desc"
            className="text-sm leading-relaxed text-pretty text-zinc-600"
          >
            {reason ??
              "Try on the four starter personas, then create a free account to build your own and keep every version saved."}
          </p>
        </div>

        <ul className="flex flex-col gap-2.5">
          {PERKS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm font-medium text-zinc-800">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-lime-300 text-zinc-950">
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              {text}
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-2 pt-1">
          <Link
            href={`/sign-up?next=${next}`}
            onClick={onBeforeNavigate}
            className="flex h-11 items-center justify-center rounded-full bg-zinc-950 text-sm font-bold text-white transition hover:bg-zinc-800"
          >
            Create free account
          </Link>
          <Link
            href={`/sign-in?next=${next}`}
            onClick={onBeforeNavigate}
            className="flex h-11 items-center justify-center rounded-full border border-zinc-200 text-sm font-bold text-zinc-800 transition hover:border-zinc-900"
          >
            I already have one
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="pt-1 text-xs font-semibold text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline"
          >
            Keep playing as a guest
          </button>
        </div>
      </div>
    </dialog>
  );
}
