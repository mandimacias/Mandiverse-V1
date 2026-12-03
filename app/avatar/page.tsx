"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  createBlankPersona,
  DEFAULT_PERSONAS,
  EYE_COLORS,
  HAIR_COLORS,
  HAIRSTYLES,
  loadActivePersonaId,
  loadSavedPersonas,
  OUTFITS,
  persistActivePersonaId,
  persistPersonas,
  Persona,
  SKIN_TONES,
  WORLD_ZONES,
  WorldZone,
} from "@/lib/avatar-personas";
import StudioCanvas from "@/components/StudioCanvas";
import WorldCanvas from "@/components/WorldCanvas";
import CustomizationPanel from "@/components/CustomizationPanel";
import PersonaDrawer from "@/components/PersonaDrawer";
import ZoneModal from "@/components/ZoneModal";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  ChevronDown,
  Compass,
  Footprints,
  Hand,
  MapPin,
  Sparkles,
  UserCheck,
  Wand2,
} from "lucide-react";

type AppMode = "studio" | "world";

export default function HomePage() {
  const [personas, setPersonas] = useState<Persona[]>(DEFAULT_PERSONAS);
  const [activeId, setActiveId] = useState<string>(DEFAULT_PERSONAS[0].id);
  const [draft, setDraft] = useState<Persona>(DEFAULT_PERSONAS[0]);
  const [hydrated, setHydrated] = useState(false);

  const [mode, setMode] = useState<AppMode>("studio");
  const [cameraPreset, setCameraPreset] = useState<"full" | "face">("full");
  const [walkPreview, setWalkPreview] = useState(false);

  // World exploration state
  const [nearbyZone, setNearbyZone] = useState<WorldZone | null>(null);
  const [openZone, setOpenZone] = useState<WorldZone | null>(null);
  const [walkToPos, setWalkToPos] = useState<[number, number, number] | null>(null);
  const [waveTrigger, setWaveTrigger] = useState(0);
  const [worldSwitcherOpen, setWorldSwitcherOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const mobileInputRef = useRef({ x: 0, z: 0 });

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Hydrate saved personas from localStorage
  useEffect(() => {
    const saved = loadSavedPersonas();
    const savedActive = loadActivePersonaId();
    const matched = saved.find((p) => p.id === savedActive) ?? saved[0];
    setPersonas(saved);
    setActiveId(matched.id);
    setDraft(matched);
    setHydrated(true);
  }, []);

  // Persist whenever personas or activeId change after hydration
  useEffect(() => {
    if (!hydrated) return;
    persistPersonas(personas);
    persistActivePersonaId(activeId);
  }, [personas, activeId, hydrated]);

  const savedActivePersona = useMemo(
    () => personas.find((p) => p.id === activeId) ?? personas[0],
    [personas, activeId]
  );

  const isDirty = useMemo(() => {
    if (!savedActivePersona) return false;
    return (
      draft.name !== savedActivePersona.name ||
      draft.vibe !== savedActivePersona.vibe ||
      draft.bodyType !== savedActivePersona.bodyType ||
      draft.skinTone !== savedActivePersona.skinTone ||
      draft.eyeColor !== savedActivePersona.eyeColor ||
      draft.hairstyle !== savedActivePersona.hairstyle ||
      draft.hairColor !== savedActivePersona.hairColor ||
      draft.outfit !== savedActivePersona.outfit
    );
  }, [draft, savedActivePersona]);

  const otherPersonas = useMemo(
    () => personas.filter((p) => p.id !== activeId),
    [personas, activeId]
  );

  const handleDraftPatch = useCallback((patch: Partial<Persona>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectPersona = useCallback(
    (persona: Persona) => {
      setActiveId(persona.id);
      setDraft(persona);
      setWorldSwitcherOpen(false);
      showToast(`Switched to ${persona.name}`);
    },
    [showToast]
  );

  const handleSaveCurrent = useCallback(() => {
    const cleaned: Persona = {
      ...draft,
      name: draft.name.trim() || "Untitled Persona",
      vibe: draft.vibe.trim() || "Digital Alter",
    };
    setPersonas((prev) => {
      const exists = prev.some((p) => p.id === cleaned.id);
      if (exists) {
        return prev.map((p) => (p.id === cleaned.id ? cleaned : p));
      }
      return [cleaned, ...prev];
    });
    setDraft(cleaned);
    setActiveId(cleaned.id);
    showToast(`Saved "${cleaned.name}"`);
  }, [draft, showToast]);

  const handleSaveAsNew = useCallback(() => {
    const newId = `persona-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const baseName = draft.name.trim() || "Persona";
    const duplicateName = personas.some(
      (p) => p.name.toLowerCase() === baseName.toLowerCase()
    )
      ? `${baseName} ${personas.length + 1}`
      : baseName;

    const created: Persona = {
      ...draft,
      id: newId,
      name: duplicateName,
      vibe: draft.vibe.trim() || "Custom Persona",
      createdAt: Date.now(),
    };
    setPersonas((prev) => [created, ...prev]);
    setActiveId(created.id);
    setDraft(created);
    showToast(`Created new persona "${created.name}"`);
  }, [draft, personas, showToast]);

  const handleCreateNewBlank = useCallback(() => {
    const fresh = createBlankPersona(personas.length);
    setPersonas((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setDraft(fresh);
    setMode("studio");
    showToast(`Started new persona "${fresh.name}"`);
  }, [personas.length, showToast]);

  const handleDeletePersona = useCallback(
    (id: string) => {
      setPersonas((prev) => {
        if (prev.length <= 1) return prev;
        const next = prev.filter((p) => p.id !== id);
        if (id === activeId) {
          setActiveId(next[0].id);
          setDraft(next[0]);
        }
        return next;
      });
      showToast("Persona removed");
    },
    [activeId, showToast]
  );

  const handleRandomize = useCallback(() => {
    const pick = <T,>(arr: T[]): T =>
      arr[Math.floor(Math.random() * arr.length)];
    setDraft((prev) => ({
      ...prev,
      bodyType: Math.random() > 0.35 ? "female" : "male",
      skinTone: pick(SKIN_TONES).hex,
      eyeColor: pick(EYE_COLORS).hex,
      hairstyle: pick(HAIRSTYLES).id,
      hairColor: pick(HAIR_COLORS).hex,
      outfit: pick(OUTFITS).id,
    }));
  }, []);

  const handleEnterWorld = useCallback(() => {
    if (isDirty) {
      handleSaveCurrent();
    }
    setMode("world");
  }, [isDirty, handleSaveCurrent]);

  const handleZoneModalAction = useCallback((zone: WorldZone) => {
    setOpenZone(null);
    if (
      zone.id === "hero-stage" ||
      zone.id === "lookbook-pedestal" ||
      zone.id === "persona-lounge"
    ) {
      setMode("studio");
    }
  }, []);

  const handleWalkTargetConsumed = useCallback(() => {
    setWalkToPos(null);
  }, []);

  // Mobile D-pad helper
  const setPad = (x: number, z: number) => {
    mobileInputRef.current = { x, z };
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#EFEBF6]">
      {/* Top Floating Brand & Mode Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 p-3 sm:p-4">
        {/* Brand */}
        <div className="pointer-events-auto flex items-center gap-2">
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-full border border-white/70 bg-white/75 px-3.5 py-2 text-xs font-bold text-zinc-700 shadow-sm backdrop-blur-xl transition hover:text-zinc-950"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Mandiverse
        </Link>
        <div className="hidden items-center gap-2.5 rounded-full border border-white/70 bg-white/75 px-4 py-2 shadow-sm backdrop-blur-xl sm:flex">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-950 text-lime-300">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="text-sm font-black tracking-tight text-zinc-950">
            persona<span className="text-purple-500">.world</span>
          </span>
        </div>
        </div>

        {/* Mode Switcher */}
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-white/70 bg-white/80 p-1 shadow-md backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setMode("studio")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              mode === "studio"
                ? "bg-zinc-950 text-white shadow-xs"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            <Wand2 className="h-3.5 w-3.5" />
            Avatar Studio
          </button>
          <button
            type="button"
            onClick={handleEnterWorld}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              mode === "world"
                ? "bg-zinc-950 text-white shadow-xs"
                : "text-zinc-600 hover:text-zinc-950"
            }`}
          >
            <Compass className="h-3.5 w-3.5" />
            Walk Website
          </button>
        </div>

        {/* Active Persona Indicator / Quick Switcher */}
        <div className="pointer-events-auto relative">
          <button
            type="button"
            onClick={() => setWorldSwitcherOpen((v) => !v)}
            className="flex items-center gap-2 rounded-full border border-white/70 bg-white/80 py-1.5 pr-3 pl-2 text-xs font-bold text-zinc-900 shadow-sm backdrop-blur-xl transition hover:bg-white"
          >
            <span
              className="h-6 w-6 rounded-full border border-black/15"
              style={{
                background: `linear-gradient(135deg, ${draft.hairColor} 45%, ${draft.skinTone} 45%)`,
              }}
            />
            <span className="hidden max-w-[100px] truncate sm:inline">
              {draft.name}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-zinc-500" />
          </button>

          {worldSwitcherOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-white/70 bg-white/95 p-2 shadow-xl backdrop-blur-2xl">
              <div className="px-2.5 py-1.5 text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                Switch Persona
              </div>
              <div className="max-h-64 space-y-1 overflow-y-auto">
                {personas.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectPersona(p)}
                    className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-semibold transition ${
                      p.id === activeId
                        ? "bg-zinc-950 text-white"
                        : "text-zinc-800 hover:bg-zinc-100"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: p.hairColor }}
                      />
                      <span className="truncate">{p.name}</span>
                    </span>
                    {p.id === activeId && <UserCheck className="h-3.5 w-3.5" />}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setWorldSwitcherOpen(false);
                  handleCreateNewBlank();
                }}
                className="mt-1.5 w-full rounded-xl border border-dashed border-zinc-300 py-1.5 text-center text-[11px] font-bold text-zinc-700 hover:border-zinc-900 hover:text-zinc-950"
              >
                + Build New Persona
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ===================== STUDIO MODE ===================== */}
      {mode === "studio" && (
        <div className="relative h-full w-full">
          {/* Full-screen 3D Turntable Studio */}
          <div className="absolute inset-0">
            <StudioCanvas
              persona={draft}
              cameraPreset={cameraPreset}
              walkPreview={walkPreview}
            />
          </div>

          {/* Floating Studio Camera Controls (Bottom Center) */}
          <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 hidden justify-center lg:flex">
            <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/70 bg-white/75 p-1.5 shadow-lg backdrop-blur-xl">
              <button
                type="button"
                onClick={() => setCameraPreset("full")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  cameraPreset === "full"
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                <Camera className="h-3.5 w-3.5" />
                Full Body
              </button>
              <button
                type="button"
                onClick={() => setCameraPreset("face")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  cameraPreset === "face"
                    ? "bg-zinc-950 text-white"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" />
                Face Close-Up
              </button>
              <button
                type="button"
                onClick={() => setWalkPreview((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  walkPreview
                    ? "bg-lime-300 text-zinc-950"
                    : "text-zinc-600 hover:text-zinc-950"
                }`}
              >
                <Footprints className="h-3.5 w-3.5" />
                {walkPreview ? "Walking" : "Test Walk"}
              </button>
            </div>
          </div>

          {/* Left Saved Personas Drawer (Desktop) */}
          <aside className="fixed top-20 left-4 z-20 hidden w-[260px] lg:block">
            <PersonaDrawer
              personas={personas}
              activeId={activeId}
              onSelect={handleSelectPersona}
              onCreateNew={handleCreateNewBlank}
              onDelete={handleDeletePersona}
            />
            <div className="mt-2.5 rounded-2xl border border-white/60 bg-white/60 px-3.5 py-2 text-center text-[11px] font-medium text-zinc-500 backdrop-blur-md">
              Drag avatar to spin 360°
            </div>
          </aside>

          {/* Right Customization Panel */}
          <aside className="fixed right-3 bottom-3 left-3 z-20 h-[48vh] lg:top-20 lg:right-4 lg:bottom-4 lg:left-auto lg:h-auto lg:w-[360px]">
            <CustomizationPanel
              draft={draft}
              isDirty={isDirty}
              onChange={handleDraftPatch}
              onSaveCurrent={handleSaveCurrent}
              onSaveAsNew={handleSaveAsNew}
              onRandomize={handleRandomize}
              onEnterWorld={handleEnterWorld}
              onFocusCamera={setCameraPreset}
            />
          </aside>
        </div>
      )}

      {/* ===================== EXPLORE (WALKABLE 3D WEBSITE) MODE ===================== */}
      {mode === "world" && (
        <div className="relative h-full w-full">
          <WorldCanvas
            activePersona={draft}
            otherPersonas={otherPersonas}
            onActiveZoneChange={setNearbyZone}
            walkToPosition={walkToPos}
            onWalkTargetConsumed={handleWalkTargetConsumed}
            waveTrigger={waveTrigger}
            mobileInputRef={mobileInputRef}
          />

          {/* Quick-Walk Website Map Pills (Top-Left under header) */}
          <div className="pointer-events-none fixed top-16 left-3 z-20 flex flex-wrap gap-1.5 sm:left-4">
            {WORLD_ZONES.map((zone) => {
              const isHere = nearbyZone?.id === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setWalkToPos(zone.position)}
                  className={`pointer-events-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold shadow-xs backdrop-blur-xl transition active:scale-95 ${
                    isHere
                      ? "border-zinc-950 bg-zinc-950 text-white"
                      : "border-white/70 bg-white/75 text-zinc-800 hover:bg-white"
                  }`}
                >
                  <MapPin
                    className="h-3 w-3"
                    style={{ color: isHere ? "#bef264" : zone.accent }}
                  />
                  {zone.title}
                </button>
              );
            })}
          </div>

          {/* Proximity Zone Prompt Banner (Bottom Center) */}
          {nearbyZone && !openZone && (
            <div className="fixed inset-x-0 bottom-20 z-20 flex justify-center px-4 sm:bottom-8">
              <button
                type="button"
                onClick={() => setOpenZone(nearbyZone)}
                className="flex items-center gap-3 rounded-full border border-white/70 bg-zinc-950/90 py-2.5 pr-3 pl-5 text-left text-white shadow-2xl backdrop-blur-xl transition hover:scale-[1.02] hover:bg-zinc-900 active:scale-95"
              >
                <div>
                  <div className="text-[10px] font-bold tracking-[0.18em] text-lime-300 uppercase">
                    {nearbyZone.badge} ZONE
                  </div>
                  <div className="text-sm font-bold">{nearbyZone.title}</div>
                </div>
                <span className="rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-zinc-950">
                  Open →
                </span>
              </button>
            </div>
          )}

          {/* Controls Legend + Wave Button (Bottom Left) */}
          <div className="fixed bottom-4 left-4 z-20 hidden items-center gap-2 sm:flex">
            <div className="flex items-center gap-3 rounded-full border border-white/70 bg-white/75 px-4 py-2 text-[11px] font-semibold text-zinc-700 shadow-sm backdrop-blur-xl">
              <span>
                <kbd className="rounded bg-zinc-900/10 px-1.5 py-0.5 font-bold">
                  WASD
                </kbd>{" "}
                Walk
              </span>
              <span>
                <kbd className="rounded bg-zinc-900/10 px-1.5 py-0.5 font-bold">
                  Click Floor
                </kbd>{" "}
                Auto-Walk
              </span>
              <span>
                <kbd className="rounded bg-zinc-900/10 px-1.5 py-0.5 font-bold">
                  Drag
                </kbd>{" "}
                Orbit
              </span>
              <span>
                <kbd className="rounded bg-zinc-900/10 px-1.5 py-0.5 font-bold">
                  Space
                </kbd>{" "}
                Jump
              </span>
            </div>
            <button
              type="button"
              onClick={() => setWaveTrigger((n) => n + 1)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/85 px-3.5 py-2 text-xs font-bold text-zinc-900 shadow-sm backdrop-blur-xl transition hover:bg-white active:scale-95"
            >
              <Hand className="h-3.5 w-3.5 text-purple-600" />
              Wave
            </button>
          </div>

          {/* Mobile Touch D-Pad (Visible on small screens) */}
          <div className="fixed right-4 bottom-4 z-20 grid grid-cols-3 gap-1 sm:hidden">
            <div />
            <button
              type="button"
              onPointerDown={() => setPad(0, -1)}
              onPointerUp={() => setPad(0, 0)}
              onPointerLeave={() => setPad(0, 0)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/70 bg-white/80 text-zinc-900 shadow backdrop-blur-md active:bg-zinc-900 active:text-white"
              aria-label="Walk forward"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => setPad(-1, 0)}
              onPointerUp={() => setPad(0, 0)}
              onPointerLeave={() => setPad(0, 0)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/70 bg-white/80 text-zinc-900 shadow backdrop-blur-md active:bg-zinc-900 active:text-white"
              aria-label="Walk left"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onPointerDown={() => setPad(0, 1)}
              onPointerUp={() => setPad(0, 0)}
              onPointerLeave={() => setPad(0, 0)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/70 bg-white/80 text-zinc-900 shadow backdrop-blur-md active:bg-zinc-900 active:text-white"
              aria-label="Walk backward"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
            <button
              type="button"
              onPointerDown={() => setPad(1, 0)}
              onPointerUp={() => setPad(0, 0)}
              onPointerLeave={() => setPad(0, 0)}
              className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/70 bg-white/80 text-zinc-900 shadow backdrop-blur-md active:bg-zinc-900 active:text-white"
              aria-label="Walk right"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <ZoneModal
            zone={openZone}
            onClose={() => setOpenZone(null)}
            onAction={handleZoneModalAction}
          />
        </div>
      )}

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-zinc-950/90 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-xl">
          {toast}
        </div>
      )}
    </main>
  );
}
