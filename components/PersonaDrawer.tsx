"use client";

import React from "react";
import { HAIRSTYLES, OUTFITS, Persona } from "@/lib/avatar-personas";
import { Plus, Trash2, Users } from "lucide-react";

interface PersonaDrawerProps {
  personas: Persona[];
  activeId: string;
  onSelect: (persona: Persona) => void;
  onCreateNew: () => void;
  onDelete: (id: string) => void;
}

export default function PersonaDrawer({
  personas,
  activeId,
  onSelect,
  onCreateNew,
  onDelete,
}: PersonaDrawerProps) {
  return (
    <div className="flex flex-col rounded-3xl border border-white/60 bg-white/75 p-4 shadow-[0_20px_60px_rgba(32,26,56,0.1)] backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-zinc-900 text-white">
            <Users className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold tracking-tight text-zinc-900">
              My Personas ({personas.length})
            </h3>
            <p className="text-[10px] text-zinc-500">
              Switch or create alter egos
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-1 rounded-full bg-zinc-900 px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-zinc-700 active:scale-95"
        >
          <Plus className="h-3.5 w-3.5" />
          New
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-x-visible lg:overflow-y-auto lg:max-h-[420px]">
        {personas.map((p) => {
          const isSelected = p.id === activeId;
          const hairLabel =
            HAIRSTYLES.find((h) => h.id === p.hairstyle)?.label ?? p.hairstyle;
          const outfitObj = OUTFITS.find((o) => o.id === p.outfit);
          const outfitLabel = outfitObj
            ? p.bodyType === "male"
              ? outfitObj.maleLabel
              : outfitObj.label
            : p.outfit;

          return (
            <div
              key={p.id}
              onClick={() => onSelect(p)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onSelect(p);
              }}
              className={`group relative flex min-w-[200px] cursor-pointer items-center justify-between gap-2.5 rounded-2xl border p-2.5 transition lg:min-w-0 ${
                isSelected
                  ? "border-zinc-900 bg-zinc-900 text-white shadow-md"
                  : "border-zinc-200/80 bg-white/85 text-zinc-900 hover:border-zinc-300 hover:bg-white"
              }`}
            >
              {/* Stylized mini color avatar badge */}
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-black/10 shadow-inner"
                  style={{ backgroundColor: p.skinTone }}
                >
                  {/* Hair top arc */}
                  <span
                    className="absolute inset-x-1 top-0.5 h-3.5 rounded-t-xl border border-black/10"
                    style={{ backgroundColor: p.hairColor }}
                  />
                  {/* Two mini eyes */}
                  <span className="mt-2 flex gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full border border-white/80"
                      style={{ backgroundColor: p.eyeColor }}
                    />
                    <span
                      className="h-2 w-2 rounded-full border border-white/80"
                      style={{ backgroundColor: p.eyeColor }}
                    />
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-xs font-bold">{p.name}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-zinc-100 text-zinc-600"
                      }`}
                    >
                      {p.bodyType === "female" ? "Femme" : "Masc"}
                    </span>
                  </div>
                  <p
                    className={`truncate text-[10px] ${
                      isSelected ? "text-zinc-300" : "text-zinc-500"
                    }`}
                  >
                    {hairLabel} • {outfitLabel}
                  </p>
                </div>
              </div>

              {personas.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(p.id);
                  }}
                  className={`rounded-xl p-1.5 opacity-60 transition hover:opacity-100 ${
                    isSelected
                      ? "hover:bg-white/15 text-zinc-200"
                      : "hover:bg-red-50 hover:text-red-600 text-zinc-400"
                  }`}
                  title={`Delete ${p.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
