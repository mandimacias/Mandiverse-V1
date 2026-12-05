"use client";

import React, { useMemo, useState } from "react";
import {
  BLUSH_COLORS,
  BlushIntensity,
  BodyType,
  DEFAULT_MAKEUP_FEMALE,
  DEFAULT_MAKEUP_MALE,
  EMOTIONS,
  EYE_COLORS,
  EYESHADOW_COLORS,
  FaceDetailId,
  FACIAL_HAIR_OPTIONS,
  HAIR_COLORS,
  HAIRSTYLES,
  LIP_COLORS,
  MakeupConfig,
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
  Smile,
  Sparkles,
  User,
} from "lucide-react";

type TabId = "identity" | "face" | "makeup" | "hair" | "outfit";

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
  const isMale = draft.bodyType === "male";

  const tabs: {
    id: TabId;
    label: string;
    icon: React.ReactNode;
    cam: "full" | "face";
  }[] = [
    { id: "identity", label: "Vibe", icon: <User className="h-3.5 w-3.5" />, cam: "full" },
    { id: "face", label: "Face", icon: <Eye className="h-3.5 w-3.5" />, cam: "face" },
    {
      id: "makeup",
      label: isMale ? "Groom" : "Makeup",
      icon: <Sparkles className="h-3.5 w-3.5" />,
      cam: "face",
    },
    { id: "hair", label: "Hair", icon: <Scissors className="h-3.5 w-3.5" />, cam: "face" },
    { id: "outfit", label: "Outfit", icon: <Shirt className="h-3.5 w-3.5" />, cam: "full" },
  ];

  const sortedHairstyles = useMemo(() => {
    return [...HAIRSTYLES].sort((a, b) => {
      const score = (tag: "Femme" | "Masc") => {
        if (isMale) return tag === "Masc" ? 0 : 1;
        return tag === "Femme" ? 0 : 1;
      };
      return score(a.styleTag) - score(b.styleTag);
    });
  }, [isMale]);

  const handleTabClick = (tab: (typeof tabs)[number]) => {
    setActiveTab(tab.id);
    onFocusCamera(tab.cam);
  };

  const handleBodyTypeSwitch = (nextType: BodyType) => {
    if (nextType === draft.bodyType) return;
    const currentHairMeta = HAIRSTYLES.find((h) => h.id === draft.hairstyle);

    if (nextType === "male") {
      const needsMascHair = currentHairMeta?.styleTag === "Femme";
      onChange({
        bodyType: "male",
        hairstyle: needsMascHair ? "locs-cap" : draft.hairstyle,
        facialHair: draft.facialHair === "none" ? "mustache-goatee" : draft.facialHair,
        makeup: { ...DEFAULT_MAKEUP_MALE },
      });
    } else {
      const needsFemmeHair = currentHairMeta?.styleTag === "Masc";
      onChange({
        bodyType: "female",
        hairstyle: needsFemmeHair ? "flipped-blowout" : draft.hairstyle,
        facialHair: "none",
        makeup: { ...DEFAULT_MAKEUP_FEMALE },
      });
    }
  };

  const patchMakeup = (patch: Partial<MakeupConfig>) => {
    onChange({
      makeup: {
        ...draft.makeup,
        ...patch,
      },
    });
  };

  return (
    <div className="flex h-full flex-col rounded-3xl border border-white/60 bg-white/75 p-3 shadow-[0_20px_60px_rgba(32,26,56,0.12)] backdrop-blur-xl lg:p-4">
      {/* Header */}
      <div className="mb-2 flex items-center justify-between gap-2 lg:mb-3">
        <div className="min-w-0">
          <p className="hidden text-[11px] font-semibold tracking-[0.2em] text-zinc-400 uppercase lg:block">
            Persona Studio
          </p>
          <h2 className="truncate text-base font-bold tracking-tight text-zinc-900 lg:text-lg">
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
      <div className="mb-3 grid grid-cols-5 gap-1 rounded-2xl bg-zinc-900/5 p-1 lg:mb-4">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab)}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[10px] font-bold transition ${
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
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain pr-1">
        {activeTab === "identity" && (
          <>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-600">
                  Persona Name
                </label>
                <input
                  type="text"
                  maxLength={22}
                  value={draft.name}
                  onChange={(e) => onChange({ name: e.target.value })}
                  placeholder="Nova, Kairo..."
                  className="w-full rounded-2xl border border-zinc-200 bg-white/90 px-3 py-2 text-xs font-bold text-zinc-900 outline-none transition focus:border-zinc-900"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-zinc-600">
                  Vibe / Tagline
                </label>
                <input
                  type="text"
                  maxLength={32}
                  value={draft.vibe}
                  onChange={(e) => onChange({ vibe: e.target.value })}
                  placeholder="Streetwear Creative"
                  className="w-full rounded-2xl border border-zinc-200 bg-white/90 px-3 py-2 text-xs text-zinc-800 outline-none transition focus:border-zinc-900"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-zinc-600">
                Icon Style
              </label>
              <div className="grid grid-cols-2 gap-2">
                {(["female", "male"] as const).map((type) => {
                  const selected = draft.bodyType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => handleBodyTypeSwitch(type)}
                      className={`flex items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900 text-white shadow-md"
                          : "border-zinc-200 bg-white/80 text-zinc-800 hover:border-zinc-300"
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold">
                          {type === "female" ? "Femme Icon" : "Masc Icon"}
                        </div>
                        <div
                          className={`text-[10px] ${
                            selected ? "text-zinc-300" : "text-zinc-500"
                          }`}
                        >
                          {type === "female"
                            ? "Bratz doll glam"
                            : "Streetwear edge"}
                        </div>
                      </div>
                      {selected && <Check className="h-3.5 w-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Facial Emotion / Expression Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-zinc-600">
                  <Smile className="h-3.5 w-3.5 text-pink-500" />
                  Persona Expression / Emotion
                </label>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {EMOTIONS.map((emo) => {
                  const selected = draft.emotion === emo.id;
                  return (
                    <button
                      key={emo.id}
                      type="button"
                      onClick={() => {
                        onChange({ emotion: emo.id });
                        onFocusCamera("face");
                      }}
                      className={`flex flex-col items-center gap-0.5 rounded-2xl border px-2 py-2.5 text-center transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900 text-white shadow-md"
                          : "border-zinc-200/80 bg-white/85 text-zinc-800 hover:border-zinc-300"
                      }`}
                      title={emo.description}
                    >
                      <span className="text-base leading-none">{emo.emoji}</span>
                      <span className="mt-1 text-[11px] font-bold">
                        {emo.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === "face" && (
          <>
            {/* Skin Tone */}
            <div className="space-y-2">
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
                      className={`group flex flex-col items-center gap-1 rounded-2xl border p-1.5 transition ${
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
            <div className="space-y-2">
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
                      className={`group flex flex-col items-center gap-1 rounded-2xl border p-1.5 transition ${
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

            {/* Facial Hair quick selector right in Face tab for Male personas! */}
            {isMale && (
              <div className="space-y-2">
                <span className="text-xs font-semibold text-zinc-700">
                  Facial Hair (Mustache / Shadow / Beard)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FACIAL_HAIR_OPTIONS.map((fh) => {
                    const selected = draft.facialHair === fh.id;
                    return (
                      <button
                        key={fh.id}
                        type="button"
                        onClick={() => onChange({ facialHair: fh.id })}
                        className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                          selected
                            ? "border-zinc-900 bg-zinc-900 text-white"
                            : "border-zinc-200 bg-white/85 text-zinc-700 hover:border-zinc-300"
                        }`}
                      >
                        {fh.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quick Expression Picker */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-zinc-700">
                Expression
              </span>
              <div className="flex flex-wrap gap-1.5">
                {EMOTIONS.map((emo) => {
                  const selected = draft.emotion === emo.id;
                  return (
                    <button
                      key={emo.id}
                      type="button"
                      onClick={() => onChange({ emotion: emo.id })}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900 text-white"
                          : "border-zinc-200 bg-white/80 text-zinc-700 hover:border-zinc-300"
                      }`}
                    >
                      <span>{emo.emoji}</span>
                      {emo.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {activeTab === "makeup" && (
          <>
            {/* Facial Hair Section (Featured at top for Male; optional for all!) */}
            {isMale && (
              <div className="space-y-2 rounded-2xl border border-zinc-200/80 bg-white/70 p-3">
                <span className="text-xs font-bold text-zinc-900">
                  Facial Hair & Shadow
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {FACIAL_HAIR_OPTIONS.map((fh) => {
                    const selected = draft.facialHair === fh.id;
                    return (
                      <button
                        key={fh.id}
                        type="button"
                        onClick={() => onChange({ facialHair: fh.id })}
                        className={`rounded-xl border px-2.5 py-2 text-left transition ${
                          selected
                            ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                            : "border-zinc-200 bg-white/90 text-zinc-800 hover:border-zinc-300"
                        }`}
                      >
                        <div className="text-[11px] font-bold">{fh.label}</div>
                        <div
                          className={`text-[9px] leading-tight ${
                            selected ? "text-zinc-300" : "text-zinc-500"
                          }`}
                        >
                          {fh.description}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Lip Gloss Color */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700">
                  {isMale ? "Lip Tone" : "Lip Gloss Color"}
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:border-zinc-400">
                  <Palette className="h-3 w-3" />
                  Custom
                  <input
                    type="color"
                    value={draft.makeup.lipColor}
                    onChange={(e) => patchMakeup({ lipColor: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {LIP_COLORS.map((lip) => {
                  const selected =
                    draft.makeup.lipColor.toLowerCase() === lip.hex.toLowerCase();
                  return (
                    <button
                      key={lip.name}
                      type="button"
                      onClick={() => patchMakeup({ lipColor: lip.hex })}
                      className={`flex flex-col items-center gap-1 rounded-2xl border p-1.5 transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900/5 ring-2 ring-zinc-900/15"
                          : "border-transparent bg-white/65 hover:border-zinc-200"
                      }`}
                    >
                      <span
                        className="relative h-7 w-7 rounded-full border border-black/10 shadow-inner"
                        style={{ backgroundColor: lip.hex }}
                      >
                        {!isMale && (
                          <span className="absolute top-1 left-1.5 h-1.5 w-2.5 rounded-full bg-white/55" />
                        )}
                      </span>
                      <span className="truncate text-[10px] font-medium text-zinc-600">
                        {lip.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Eyeshadow Color */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700">
                  Eyeshadow Shimmer
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:border-zinc-400">
                  <Palette className="h-3 w-3" />
                  Custom
                  <input
                    type="color"
                    value={
                      draft.makeup.eyeshadowColor === "none"
                        ? "#E69BC2"
                        : draft.makeup.eyeshadowColor
                    }
                    onChange={(e) =>
                      patchMakeup({ eyeshadowColor: e.target.value })
                    }
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {EYESHADOW_COLORS.map((sh) => {
                  const selected =
                    draft.makeup.eyeshadowColor.toLowerCase() ===
                    sh.hex.toLowerCase();
                  return (
                    <button
                      key={sh.name}
                      type="button"
                      onClick={() => patchMakeup({ eyeshadowColor: sh.hex })}
                      className={`flex flex-col items-center gap-1 rounded-2xl border p-1.5 transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900/5 ring-2 ring-zinc-900/15"
                          : "border-transparent bg-white/65 hover:border-zinc-200"
                      }`}
                    >
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full border border-black/10 text-[10px] font-bold text-zinc-400"
                        style={{
                          backgroundColor:
                            sh.hex === "none" ? "#F4F4F6" : sh.hex,
                        }}
                      >
                        {sh.hex === "none" ? "∅" : ""}
                      </span>
                      <span className="truncate text-[10px] font-medium text-zinc-600">
                        {sh.name.split(" ")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Blush Color & Intensity */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-700">
                  Blush Shade & Glow
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-zinc-600 hover:border-zinc-400">
                  <Palette className="h-3 w-3" />
                  Custom
                  <input
                    type="color"
                    value={draft.makeup.blushColor}
                    onChange={(e) => patchMakeup({ blushColor: e.target.value })}
                    className="sr-only"
                  />
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {BLUSH_COLORS.map((blush) => {
                  const selected =
                    draft.makeup.blushColor.toLowerCase() ===
                    blush.hex.toLowerCase();
                  return (
                    <button
                      key={blush.name}
                      type="button"
                      title={blush.name}
                      onClick={() => patchMakeup({ blushColor: blush.hex })}
                      className={`h-8 w-8 rounded-full border transition hover:scale-110 ${
                        selected
                          ? "scale-110 border-zinc-900 ring-2 ring-zinc-900/30"
                          : "border-black/15"
                      }`}
                      style={{ backgroundColor: blush.hex }}
                    />
                  );
                })}
              </div>
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(
                  [
                    { id: "soft", label: isMale ? "Minimal" : "Soft" },
                    { id: "doll", label: isMale ? "Subtle" : "Doll Glam" },
                    { id: "editorial", label: "Heavy" },
                  ] as { id: BlushIntensity; label: string }[]
                ).map((lvl) => (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => patchMakeup({ blushIntensity: lvl.id })}
                    className={`rounded-xl border py-1.5 text-[11px] font-bold transition ${
                      draft.makeup.blushIntensity === lvl.id
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-white/80 text-zinc-700 hover:border-zinc-300"
                    }`}
                  >
                    {lvl.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Face Details: Freckles / Beauty Mark */}
            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-zinc-700">
                Finishing Detail
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "none", label: "Clean Skin" },
                    { id: "freckles", label: "Freckles" },
                    { id: "beauty-mark", label: "Beauty Mark" },
                  ] as { id: FaceDetailId; label: string }[]
                ).map((det) => (
                  <button
                    key={det.id}
                    type="button"
                    onClick={() => patchMakeup({ faceDetail: det.id })}
                    className={`rounded-xl border py-1.5 text-[11px] font-bold transition ${
                      draft.makeup.faceDetail === det.id
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-white/80 text-zinc-700 hover:border-zinc-300"
                    }`}
                  >
                    {det.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {activeTab === "hair" && (
          <>
            {/* 9 Curated Hairstyles (sorted with active Icon Style first!) */}
            <div className="space-y-2">
              <span className="text-xs font-semibold text-zinc-700">
                {isMale
                  ? "Hairstyles (Masc Icon Cuts Featured First)"
                  : "Hairstyles (Femme Icon Styles Featured First)"}
              </span>
              <div className="grid grid-cols-2 gap-2">
                {sortedHairstyles.map((style) => {
                  const selected = draft.hairstyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => onChange({ hairstyle: style.id })}
                      className={`flex flex-col justify-between rounded-2xl border p-2.5 text-left transition ${
                        selected
                          ? "border-zinc-900 bg-zinc-900 text-white shadow-md"
                          : "border-zinc-200/80 bg-white/85 text-zinc-900 hover:border-zinc-300"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-1">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                            selected
                              ? "bg-white/20 text-white"
                              : style.styleTag === "Masc"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-pink-100 text-pink-700"
                          }`}
                        >
                          {style.styleTag}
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
                  Hair & Beard Color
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
              {isMale
                ? "Select Masc Icon Outfit (2 Curated Looks)"
                : "Select Femme Icon Outfit (2 Curated Looks)"}
            </span>
            {OUTFITS.map((outfit) => {
              const selected = draft.outfit === outfit.id;
              const title = isMale ? outfit.maleLabel : outfit.label;
              const tagline = isMale ? outfit.maleTagline : outfit.tagline;
              const desc = isMale ? outfit.maleDescription : outfit.description;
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
                        style={{
                          backgroundColor: isMale
                            ? outfit.id === "chrome-street"
                              ? "#6A784B"
                              : "#434854"
                            : outfit.accent,
                        }}
                      />
                      <span className="text-sm font-bold">{title}</span>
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
                    {tagline}
                  </p>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      selected ? "text-zinc-300" : "text-zinc-500"
                    }`}
                  >
                    {desc}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer Save + Explore Actions */}
      <div className="mt-2 space-y-2 border-t border-zinc-200/70 pt-2 lg:mt-4 lg:pt-3">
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
