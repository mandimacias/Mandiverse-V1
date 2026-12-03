"use client";

import React, { useState } from "react";
import {
  EYE_COLORS,
  HAIR_COLORS,
  HAIRSTYLES,
  OUTFITS,
  Persona,
  SKIN_TONES,
} from "@/lib/avatar-personas";
import {
  Check,
  CopyPlus,
  Dices,
  Eye,
  Footprints,
  Palette,
  Save,
  Scissors,
  Shirt,
  Sparkles,
  User,
} from "lucide-react";

type TabId = "identity" | "face" | "hair" | "outfit";

interface CustomizationPanelProps {
  draft: Persona;
  isDirty: boolean;
  onChange: (patch: Partial<Persona>) => void;
  onSaveCurrent: () => void;
  onSaveAsNew: () => void;
  onRandomize: () => void;
  onEnterWorld: () => void;
  onFocusCamera: (preset: "full" | "face") => void;
}

export default function CustomizationPanel({
  draft,
  isDirty,
  onChange,
  onSaveCurrent,
  onSaveAsNew,
  onRandomize,
  onEnterWorld,
  onFocusCamera,
}: CustomizationPanelProps) {
  const [activeTab, setActiveTab] = useState<TabId>("identity");

  const tabs: { id: TabId; label: string; icon: React.ReactNode; cam: "full" | "face" }[] = [
    { id: "identity", label: "Identity", icon: <User className="h-3.5 w-3.5" />, cam: "full" },
    { id: "face", label: "Skin & Eyes", icon: <Eye className="h-3.5 w-3.5" />, cam: "face" },
    { id: "hair", label: "Hair", icon: <Scissors className="h-3.5 w-3.5" />, cam: "face" },
    { id: "outfit", label: "Outfits", icon: <Shirt className="h-3.5 w-3.5" />, cam: "full" },
  ];

  const handleTabClick = (tab: (typeof tabs)[number]) => {
    setActiveTab(tab.id);
    onFocusCamera(tab.cam);
  };

  return (
    <div className="flex h-full flex-col rounded-3xl border border-white/60 bg-white/75 p-4 shadow-[0_20px_60px_rgba(32,26,56,0.12)] backdrop-blur-xl">
      {/* Header */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.2em] text-zinc-400 uppercase">
            Persona Studio
          </p>
          <h2 className="text-lg font-bold tracking-tight text-zinc-900">
            {draft.name || "Untitled Persona"}
          </h2>
        </div>
        <button
          type="button"
          onClick={onRandomize}
          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/80 bg-white/90 px-3 py-1.5 text-xs font-semibold text-zinc-700 shadow-xs transition hover:border-zinc-300 hover:bg-zinc-50 active:scale-95"
          title="Randomize look"
        >
          <Dices className="h-3.5 w-3.5" />
          Shuffle
        </button>
      </div>

      {/* Category Tabs */}
      <div className="mb-4 grid grid-cols-4 gap-1.5 rounded-2xl bg-zinc-900/5 p-1">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-semibold transition ${
                active
                  ? "bg-zinc-900 text-white shadow-sm"
                  : "text-zinc-600 hover:bg-white/70 hover:text-zinc-900"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Tab Content */}
      <div className="flex-1 space-y-5 overflow-y-auto pr-1">
        {activeTab === "identity" && (
          <>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-600">
                Persona Name
              </label>
              <input
                type="text"
                maxLength={22}
                value={draft.name}
                onChange={(e) => onChange({ name: e.target.value })}
                placeholder="e.g. Nova, Pearl, Kairo..."
                className="w-full rounded-2xl border border-zinc-200 bg-white/90 px-3.5 py-2.5 text-sm font-semibold text-zinc-900 outline-none transition focus:border-zinc-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-600">
                Persona Vibe / Role
              </label>
              <input
                type="text"
                maxLength={32}
                value={draft.vibe}
                onChange={(e) => onChange({ vibe: e.target.value })}
                placeholder="e.g. Y2K Chrome Muse"
                className="w-full rounded-2xl border border-zinc-200 bg-white/90 px-3.5 py-2.5 text-sm text-zinc-800 outline-none transition focus:border-zinc-900"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-600">
                Body Type
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(["female", "male"] as const).map((type) => {
                  const selected = draft.bodyType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => onChange({ bodyType: type })}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900 text-white shadow-md"
                          : "border-zinc-200 bg-white/80 text-zinc-800 hover:border-zinc-300"
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold capitalize">{type}</div>
                        <div
                          className={`text-[11px] ${
                            selected ? "text-zinc-300" : "text-zinc-500"
                          }`}
                        >
                          {type === "female"
                            ? "Soft sculpted glam"
                            : "Broad athletic silhouette"}
                        </div>
                      </div>
                      {selected && <Check className="h-4 w-4 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-purple-200/70 bg-gradient-to-br from-purple-50/90 via-white/80 to-sky-50/90 p-3.5">
              <div className="mb-1 flex items-center gap-1.5 text-xs font-bold text-zinc-800">
                <Sparkles className="h-3.5 w-3.5 text-purple-500" />
                Multi-Persona Tip
              </div>
              <p className="text-xs leading-relaxed text-zinc-600">
                Create and name as many alter egos as you like. Your saved
                personas will even appear hanging out in the{" "}
                <span className="font-semibold text-zinc-800">Persona Lounge</span>{" "}
                while you walk around!
              </p>
            </div>
          </>
        )}

        {activeTab === "face" && (
          <>
            {/* Skin Tone */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700">
                  Skin Tone
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:border-zinc-400">
                  <Palette className="h-3 w-3" />
                  Custom
                  <input
                    type="color"
                    value={draft.skinTone}
                    onChange={(e) => onChange({ skinTone: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {SKIN_TONES.map((tone) => {
                  const selected =
                    draft.skinTone.toLowerCase() === tone.hex.toLowerCase();
                  return (
                    <button
                      key={tone.name}
                      type="button"
                      onClick={() => onChange({ skinTone: tone.hex })}
                      className={`group flex flex-col items-center gap-1.5 rounded-2xl border p-2 transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900/5 ring-2 ring-zinc-900/15"
                          : "border-transparent bg-white/60 hover:border-zinc-200"
                      }`}
                    >
                      <span
                        className="h-8 w-8 rounded-full border border-black/10 shadow-inner transition group-hover:scale-105"
                        style={{ backgroundColor: tone.hex }}
                      />
                      <span className="text-[10px] font-medium text-zinc-600">
                        {tone.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Eye Color */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700">
                  Eye Color
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:border-zinc-400">
                  <Palette className="h-3 w-3" />
                  Custom
                  <input
                    type="color"
                    value={draft.eyeColor}
                    onChange={(e) => onChange({ eyeColor: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {EYE_COLORS.map((eye) => {
                  const selected =
                    draft.eyeColor.toLowerCase() === eye.hex.toLowerCase();
                  return (
                    <button
                      key={eye.name}
                      type="button"
                      onClick={() => onChange({ eyeColor: eye.hex })}
                      className={`group flex flex-col items-center gap-1.5 rounded-2xl border p-2 transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900/5 ring-2 ring-zinc-900/15"
                          : "border-transparent bg-white/60 hover:border-zinc-200"
                      }`}
                    >
                      <span
                        className="relative flex h-8 w-8 items-center justify-center rounded-full border border-black/15 shadow-inner transition group-hover:scale-105"
                        style={{ backgroundColor: eye.hex }}
                      >
                        <span className="h-3 w-3 rounded-full bg-zinc-950" />
                        <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-white" />
                      </span>
                      <span className="text-[10px] font-medium text-zinc-600">
                        {eye.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === "hair" && (
          <>
            {/* 6 Hairstyles (3 Long + 3 Short) */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-zinc-700">
                Hairstyle (6 Options — Long & Short)
              </span>
              <div className="grid grid-cols-2 gap-2">
                {HAIRSTYLES.map((style) => {
                  const selected = draft.hairstyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => onChange({ hairstyle: style.id })}
                      className={`flex flex-col justify-between rounded-2xl border p-3 text-left transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900 text-white shadow-md"
                          : "border-zinc-200/80 bg-white/85 text-zinc-900 hover:border-zinc-300"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-1">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                            selected
                              ? "bg-white/20 text-white"
                              : style.length === "Long"
                              ? "bg-purple-100 text-purple-700"
                              : "bg-sky-100 text-sky-700"
                          }`}
                        >
                          {style.length}
                        </span>
                        {selected && <Check className="h-3.5 w-3.5" />}
                      </div>
                      <div className="text-xs font-bold">{style.label}</div>
                      <div
                        className={`mt-0.5 text-[10px] leading-snug ${
                          selected ? "text-zinc-300" : "text-zinc-500"
                        }`}
                      >
                        {style.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hair Color */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700">
                  Hair Color
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:border-zinc-400">
                  <Palette className="h-3 w-3" />
                  Custom
                  <input
                    type="color"
                    value={draft.hairColor}
                    onChange={(e) => onChange({ hairColor: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {HAIR_COLORS.map((swatch) => {
                  const selected =
                    draft.hairColor.toLowerCase() === swatch.hex.toLowerCase();
                  return (
                    <button
                      key={swatch.name}
                      type="button"
                      onClick={() => onChange({ hairColor: swatch.hex })}
                      title={swatch.name}
                      className={`h-8 w-8 rounded-full border transition hover:scale-110 ${
                        selected
                          ? "scale-110 border-zinc-900 ring-2 ring-zinc-900/30"
                          : "border-black/15"
                      }`}
                      style={{ backgroundColor: swatch.hex }}
                    />
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === "outfit" && (
          <div className="space-y-3">
            <span className="text-xs font-semibold text-zinc-700">
              Select Outfit (2 Curated Looks)
            </span>
            {OUTFITS.map((outfit) => {
              const selected = draft.outfit === outfit.id;
              return (
                <button
                  key={outfit.id}
                  type="button"
                  onClick={() => onChange({ outfit: outfit.id })}
                  className={`w-full rounded-2xl border p-4 text-left transition ${
                    selected
                      ? "border-zinc-900 bg-zinc-900 text-white shadow-lg"
                      : "border-zinc-200 bg-white/85 text-zinc-900 hover:border-zinc-300"
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-black/15"
                        style={{ backgroundColor: outfit.accent }}
                      />
                      <span className="text-sm font-bold">{outfit.label}</span>
                    </div>
                    {selected && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold">
                        <Check className="h-3 w-3" /> Equipped
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-[11px] font-semibold ${
                      selected ? "text-lime-300" : "text-purple-600"
                    }`}
                  >
                    {outfit.tagline}
                  </p>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      selected ? "text-zinc-300" : "text-zinc-500"
                    }`}
                  >
                    {outfit.description}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Save + Explore Actions */}
      <div className="mt-4 space-y-2 border-t border-zinc-200/70 pt-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onSaveCurrent}
            className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border px-3 py-2.5 text-xs font-bold transition active:scale-95 ${
              isDirty
                ? "border-zinc-900 bg-zinc-900/10 text-zinc-900 hover:bg-zinc-900/15"
                : "border-zinc-200 bg-white/80 text-zinc-600 hover:bg-white"
            }`}
          >
            <Save className="h-3.5 w-3.5" />
            {isDirty ? "Save Changes" : "Saved"}
          </button>
          <button
            type="button"
            onClick={onSaveAsNew}
            className="inline-flex items-center justify-center gap-1.5 rounded-2xl border border-zinc-200 bg-white/90 px-3 py-2.5 text-xs font-bold text-zinc-800 transition hover:border-zinc-300 hover:bg-white active:scale-95"
          >
            <CopyPlus className="h-3.5 w-3.5" />
            Save as New
          </button>
        </div>

        <button
          type="button"
          onClick={onEnterWorld}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-950 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-zinc-950/20 transition hover:bg-zinc-800 active:scale-[0.98]"
        >
          <Footprints className="h-4 w-4 text-lime-300" />
          Enter 16 Mandi World as {draft.name || "Persona"}
        </button>
      </div>
    </div>
  );
}
