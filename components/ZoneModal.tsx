"use client";

import React from "react";
import { WorldZone } from "@/lib/avatar-personas";
import { ArrowRight, Sparkles, X } from "lucide-react";

interface ZoneModalProps {
  zone: WorldZone | null;
  onClose: () => void;
  onAction: (zone: WorldZone) => void;
}

export default function ZoneModal({ zone, onClose, onAction }: ZoneModalProps) {
  if (!zone) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-zinc-950/35 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-white/70 bg-white/90 p-6 shadow-2xl backdrop-blur-2xl">
        {/* Accent top glow */}
        <div
          className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full opacity-35 blur-3xl"
          style={{ backgroundColor: zone.accent }}
        />

        <div className="relative flex items-start justify-between gap-4">
          <div>
            <span
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.18em] text-zinc-900 uppercase"
              style={{ backgroundColor: `${zone.accent}55` }}
            >
              <Sparkles className="h-3 w-3" />
              {zone.badge}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-zinc-950">
              {zone.title}
            </h2>
            <p className="text-sm font-medium text-zinc-500">{zone.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-zinc-200 bg-white/80 p-2 text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="relative mt-4 text-sm leading-relaxed text-zinc-700">
          {zone.description}
        </p>

        <div className="relative mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {zone.highlights.map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-zinc-200/80 bg-white/80 p-3"
            >
              <div className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                {item.label}
              </div>
              <div className="mt-1 text-xs font-bold text-zinc-900">
                {item.value}
              </div>
            </div>
          ))}
        </div>

        <div className="relative mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-bold text-zinc-700 transition hover:bg-zinc-50"
          >
            Keep Walking
          </button>
          <button
            type="button"
            onClick={() => onAction(zone)}
            className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:bg-zinc-800 active:scale-95"
          >
            {zone.ctaLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
