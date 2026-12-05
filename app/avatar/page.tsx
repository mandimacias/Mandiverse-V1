"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BLUSH_COLORS,
  createBlankPersona,
  DEFAULT_PERSONAS,
  EMOTIONS,
  EYE_COLORS,
  EYESHADOW_COLORS,
  FACIAL_HAIR_OPTIONS,
  DEFAULT_MAKEUP_FEMALE,
  DEFAULT_MAKEUP_MALE,
  HAIR_COLORS,
  HAIRSTYLES,
  LIP_COLORS,
  loadActivePersonaId,
  loadSavedPersonas,
  OUTFITS,
  persistActivePersonaId,
  persistPersonas,
  Persona,
  SKIN_TONES,
} from "@/lib/avatar-personas";
import StudioCanvas from "@/components/StudioCanvas";
import CustomizationPanel from "@/components/CustomizationPanel";
import PersonaDrawer from "@/components/PersonaDrawer";
import GuestSavePrompt from "@/components/GuestSavePrompt";
import { authClient } from "@/lib/auth-client";
import {
  getMyAvatarCollection,
  saveMyAvatarCollection,
} from "@/app/actions/avatars";
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  Cloud,
  Footprints,
  Sparkles,
  UserCheck,
} from "lucide-react";

const GUEST_PROMPT_SEEN_KEY = "mandiverse_guest_prompt_seen";
const GUEST_PROMPT_DELAY_MS = 6000;
const CLOUD_SAVE_DEBOUNCE_MS = 800;

export default function HomePage() {
  const [personas, setPersonas] = useState<Persona[]>(DEFAULT_PERSONAS);
  const [activeId, setActiveId] = useState<string>(DEFAULT_PERSONAS[0].id);
  const [draft, setDraft] = useState<Persona>(DEFAULT_PERSONAS[0]);
  const [hydrated, setHydrated] = useState(false);

  const router = useRouter();
  const [cameraPreset, setCameraPreset] = useState<"full" | "face">("full");
  const [walkPreview, setWalkPreview] = useState(false);
  const [worldSwitcherOpen, setWorldSwitcherOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const { data: session, isPending: sessionPending } = authClient.useSession();
  const userId = session?.user?.id ?? null;
  const isGuest = !sessionPending && !userId;

  const [promptOpen, setPromptOpen] = useState(false);
  const [promptReason, setPromptReason] = useState<string | null>(null);

  const openGuestPrompt = useCallback((reason: string | null = null) => {
    setPromptReason(reason);
    setPromptOpen(true);
    try {
      window.sessionStorage.setItem(GUEST_PROMPT_SEEN_KEY, "1");
    } catch {}
  }, []);

  // Guests get the four starter personas; members load their saved collection.
  useEffect(() => {
    if (sessionPending) return;
    let cancelled = false;
    const localActive = loadActivePersonaId();

    const apply = (list: Persona[], preferredId: string | null) => {
      const matched = list.find((p) => p.id === preferredId) ?? list[0];
      setPersonas(list);
      setActiveId(matched.id);
      setDraft(matched);
      setHydrated(true);
    };

    if (!userId) {
      apply(DEFAULT_PERSONAS, localActive);
      return;
    }

    // First sign-in seeds the account from whatever this browser already had,
    // including a look the visitor built as a guest.
    const local = loadSavedPersonas();
    getMyAvatarCollection()
      .then((res) => {
        if (cancelled) return;
        if (res.signedIn && res.personas.length > 0) {
          apply(res.personas, res.activeId ?? localActive);
        } else {
          apply(local, localActive);
        }
      })
      .catch(() => {
        if (!cancelled) apply(local, localActive);
      });

    return () => {
      cancelled = true;
    };
  }, [sessionPending, userId]);

  // Members: mirror locally for the world scene and save to their account.
  useEffect(() => {
    if (!hydrated || !userId) return;
    persistPersonas(personas);
    persistActivePersonaId(activeId);
    const timer = window.setTimeout(() => {
      saveMyAvatarCollection({ personas, activeId })
        .then((res) => {
          if (!res.ok) showToast(res.error);
        })
        .catch(() => showToast("Couldn't save to your account. Retrying on next change."));
    }, CLOUD_SAVE_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [personas, activeId, hydrated, userId, showToast]);

  useEffect(() => {
    if (!hydrated || !isGuest) return;
    persistActivePersonaId(activeId);
  }, [activeId, hydrated, isGuest]);

  // Invite guests once per browser session.
  useEffect(() => {
    if (!hydrated || !isGuest) return;
    try {
      if (window.sessionStorage.getItem(GUEST_PROMPT_SEEN_KEY)) return;
    } catch {}
    const timer = window.setTimeout(() => openGuestPrompt(), GUEST_PROMPT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [hydrated, isGuest, openGuestPrompt]);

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
      draft.outfit !== savedActivePersona.outfit ||
      draft.emotion !== savedActivePersona.emotion ||
      draft.facialHair !== savedActivePersona.facialHair ||
      draft.makeup.lipColor !== savedActivePersona.makeup.lipColor ||
      draft.makeup.blushColor !== savedActivePersona.makeup.blushColor ||
      draft.makeup.blushIntensity !== savedActivePersona.makeup.blushIntensity ||
      draft.makeup.eyeshadowColor !== savedActivePersona.makeup.eyeshadowColor ||
      draft.makeup.faceDetail !== savedActivePersona.makeup.faceDetail
    );
  }, [draft, savedActivePersona]);

  const otherPersonas = useMemo(
    () => personas.filter((p) => p.id !== activeId),
    [personas, activeId]
  );

  const handleDraftPatch = useCallback((patch: Partial<Persona>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  }, []);

  const confirmDiscardChanges = useCallback(
    () =>
      !isDirty ||
      window.confirm(
        `You have unsaved changes to ${draft.name || "this persona"}. Discard them?`
      ),
    [isDirty, draft.name]
  );

  const handleSelectPersona = useCallback(
    (persona: Persona) => {
      setWorldSwitcherOpen(false);
      if (persona.id === activeId) return;
      if (!confirmDiscardChanges()) return;
      setActiveId(persona.id);
      setDraft(persona);
      showToast(`Switched to ${persona.name}`);
    },
    [activeId, confirmDiscardChanges, showToast]
  );

  const handleSaveCurrent = useCallback(() => {
    if (isGuest) {
      openGuestPrompt(
        "Love this look? Create a free account to save it, plus every other version you build."
      );
      return;
    }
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
  }, [draft, showToast, isGuest, openGuestPrompt]);

  const handleSaveAsNew = useCallback(() => {
    if (isGuest) {
      openGuestPrompt(
        "Saving new versions is for members. Create a free account to keep as many avatars as you like."
      );
      return;
    }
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
  }, [draft, personas, showToast, isGuest, openGuestPrompt]);

  const handleCreateNewBlank = useCallback(() => {
    if (isGuest) {
      openGuestPrompt(
        "Build your own avatar from scratch with a free account, and every version you make stays saved."
      );
      return;
    }
    if (!confirmDiscardChanges()) return;
    const fresh = createBlankPersona(personas.length);
    setPersonas((prev) => [fresh, ...prev]);
    setActiveId(fresh.id);
    setDraft(fresh);
    showToast(`Started new persona "${fresh.name}"`);
  }, [confirmDiscardChanges, personas.length, showToast, isGuest, openGuestPrompt]);

  const handleDeletePersona = useCallback(
    (id: string) => {
      if (isGuest) {
        openGuestPrompt(
          "The four starter personas stay put for guests. Create an account to manage your own collection."
        );
        return;
      }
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
    [activeId, showToast, isGuest, openGuestPrompt]
  );

  // Carry a guest's tweaked look into their new account as its own persona.
  const stashGuestDraft = useCallback(() => {
    if (!isDirty) return;
    const carried: Persona = {
      ...draft,
      id: `persona-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: draft.name.trim() || "My Avatar",
      vibe: draft.vibe.trim() || "Custom Persona",
      createdAt: Date.now(),
    };
    persistPersonas([carried, ...personas]);
    persistActivePersonaId(carried.id);
  }, [isDirty, draft, personas]);

  const handleRandomize = useCallback(() => {
    const pick = <T,>(arr: T[]): T =>
      arr[Math.floor(Math.random() * arr.length)];
    const bodyType = Math.random() > 0.35 ? "female" : "male";
    const matchingHair = HAIRSTYLES.filter((h) =>
      bodyType === "male" ? h.styleTag === "Masc" : h.styleTag === "Femme"
    );
    setDraft((prev) => ({
      ...prev,
      bodyType,
      skinTone: pick(SKIN_TONES).hex,
      eyeColor: pick(EYE_COLORS).hex,
      hairstyle: pick(matchingHair).id,
      hairColor: pick(HAIR_COLORS).hex,
      outfit: pick(OUTFITS).id,
      emotion: pick(EMOTIONS).id,
      facialHair: bodyType === "male" ? pick(FACIAL_HAIR_OPTIONS).id : "none",
      makeup:
        bodyType === "female"
          ? {
              ...DEFAULT_MAKEUP_FEMALE,
              lipColor: pick(LIP_COLORS).hex,
              blushColor: pick(BLUSH_COLORS).hex,
              blushIntensity: pick(["soft", "doll", "editorial"] as const),
              eyeshadowColor: pick(EYESHADOW_COLORS).hex,
              faceDetail: pick(["none", "freckles", "beauty-mark"] as const),
            }
          : { ...DEFAULT_MAKEUP_MALE },
    }));
  }, []);

  const handleEnterWorld = useCallback(() => {
    if (isDirty && !isGuest) {
      handleSaveCurrent();
    }
    persistPersonas(
      personas.some((p) => p.id === draft.id)
        ? personas.map((p) => (p.id === draft.id ? draft : p))
        : [draft, ...personas]
    );
    persistActivePersonaId(draft.id);
    router.push("/world/sixteen");
  }, [isDirty, isGuest, handleSaveCurrent, personas, draft, router]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-[#EFEBF6]">
      {/* Top Floating Brand & Mode Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-4 sm:pt-[max(1rem,env(safe-area-inset-top))]">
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

        {/* Active Persona Indicator / Quick Switcher */}
        <div className="pointer-events-auto relative flex items-center gap-2">
          {isGuest && (
            <button
              type="button"
              onClick={() => openGuestPrompt()}
              className="flex items-center gap-1.5 rounded-full bg-zinc-950 px-3.5 py-2 text-xs font-bold text-lime-300 shadow-sm transition hover:bg-zinc-800"
            >
              <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Save my avatars</span>
              <span className="sm:hidden">Save</span>
            </button>
          )}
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
      {(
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
          <div className="pointer-events-none fixed inset-x-0 top-[calc(max(0.75rem,env(safe-area-inset-top))+2.75rem)] z-20 flex justify-center lg:top-auto lg:bottom-5">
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
          <aside className="fixed right-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-3 z-20 mx-auto h-[min(56dvh,560px)] max-w-xl lg:top-20 lg:right-4 lg:bottom-4 lg:left-auto lg:mx-0 lg:h-auto lg:w-[360px] lg:max-w-none">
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


      {/* Subtle Toast Notification */}
      {toast && (
        <div className="pointer-events-none fixed top-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-zinc-950/90 px-4 py-2 text-xs font-bold text-white shadow-xl backdrop-blur-xl">
          {toast}
        </div>
      )}

      {isGuest && (
        <GuestSavePrompt
          open={promptOpen}
          reason={promptReason}
          onClose={() => setPromptOpen(false)}
          onBeforeNavigate={stashGuestDraft}
        />
      )}
    </main>
  );
}
