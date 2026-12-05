export type BodyType = "female" | "male";

export type HairstyleId =
  | "twin-braids"
  | "flipped-blowout"
  | "hime-bangs"
  | "sleek-clips"
  | "high-bun-tendrils"
  | "locs-cap"
  | "rebel-quiff"
  | "dread-fringe"
  | "liberty-spikes";

export type OutfitId = "chrome-street" | "gallery-luxe";

export type EmotionId =
  | "baddie"
  | "happy"
  | "flirty"
  | "dreamy"
  | "surprised"
  | "unbothered";

export type BlushIntensity = "soft" | "doll" | "editorial";

export type FaceDetailId = "none" | "freckles" | "beauty-mark";

export type FacialHairId =
  | "none"
  | "stubble"
  | "mustache"
  | "mustache-goatee"
  | "full-beard";

export interface MakeupConfig {
  lipColor: string;
  blushColor: string;
  blushIntensity: BlushIntensity;
  eyeshadowColor: string;
  faceDetail: FaceDetailId;
}

export interface Persona {
  id: string;
  name: string;
  vibe: string;
  bodyType: BodyType;
  skinTone: string;
  eyeColor: string;
  hairstyle: HairstyleId;
  hairColor: string;
  outfit: OutfitId;
  emotion: EmotionId;
  facialHair: FacialHairId;
  makeup: MakeupConfig;
  createdAt: number;
}

export interface SwatchOption {
  name: string;
  hex: string;
}

export interface HairstyleOption {
  id: HairstyleId;
  label: string;
  length: "Long" | "Short";
  styleTag: "Femme" | "Masc";
  description: string;
}

export interface OutfitOption {
  id: OutfitId;
  label: string;
  maleLabel: string;
  tagline: string;
  maleTagline: string;
  description: string;
  maleDescription: string;
  accent: string;
}

export interface EmotionOption {
  id: EmotionId;
  label: string;
  emoji: string;
  description: string;
}

export interface FacialHairOption {
  id: FacialHairId;
  label: string;
  description: string;
}

export interface WorldZone {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  position: [number, number, number];
  radius: number;
  accent: string;
  description: string;
  highlights: { label: string; value: string }[];
  ctaLabel: string;
}

export const DEFAULT_MAKEUP_FEMALE: MakeupConfig = {
  lipColor: "#E4738C",
  blushColor: "#E86F82",
  blushIntensity: "doll",
  eyeshadowColor: "#E6A9C8",
  faceDetail: "freckles",
};

export const DEFAULT_MAKEUP_MALE: MakeupConfig = {
  lipColor: "#9B6254",
  blushColor: "#C87A6B",
  blushIntensity: "soft",
  eyeshadowColor: "none",
  faceDetail: "none",
};

export const SKIN_TONES: SwatchOption[] = [
  { name: "Porcelain", hex: "#F7DCD0" },
  { name: "Ivory Peach", hex: "#F0C8B4" },
  { name: "Warm Sand", hex: "#E2AF92" },
  { name: "Golden Honey", hex: "#CF9472" },
  { name: "Caramel Glow", hex: "#B57854" },
  { name: "Warm Sienna", hex: "#945B3E" },
  { name: "Deep Espresso", hex: "#6F3F29" },
  { name: "Rich Ebony", hex: "#4D2A1C" },
];

export const EYE_COLORS: SwatchOption[] = [
  { name: "Olive Hazel", hex: "#76805A" },
  { name: "Emerald", hex: "#4EA057" },
  { name: "Warm Espresso", hex: "#3B2214" },
  { name: "Honey Amber", hex: "#C88A32" },
  { name: "Glacier Blue", hex: "#74B4DE" },
  { name: "Doll Pink", hex: "#DF7CA5" },
  { name: "Chrome Silver", hex: "#98A7B8" },
  { name: "Lilac Violet", hex: "#9A74E0" },
];

export const HAIR_COLORS: SwatchOption[] = [
  { name: "Neon Lime", hex: "#A8E62E" },
  { name: "Rich Chocolate", hex: "#3B251D" },
  { name: "Ash Blonde", hex: "#CBB89E" },
  { name: "Jet Black", hex: "#141418" },
  { name: "Platinum Ice", hex: "#F1ECDF" },
  { name: "Cherry Cola", hex: "#5A1F2B" },
  { name: "Baby Blue", hex: "#94BFE8" },
  { name: "Bubblegum", hex: "#F279B4" },
  { name: "Butter Blonde", hex: "#F1D48A" },
  { name: "Copper Flame", hex: "#C45B2C" },
];

export const LIP_COLORS: SwatchOption[] = [
  { name: "Baby Doll Pink", hex: "#E67996" },
  { name: "Nude Glass", hex: "#D69A8C" },
  { name: "Vampy Berry", hex: "#7A1F40" },
  { name: "Cherry Gloss", hex: "#C72B48" },
  { name: "Peach Glaze", hex: "#E98B72" },
  { name: "Hot Magenta", hex: "#E03A88" },
  { name: "Mocha Latte", hex: "#8B5849" },
  { name: "Soft Mauve", hex: "#B96E88" },
];

export const BLUSH_COLORS: SwatchOption[] = [
  { name: "Rosy Doll", hex: "#E86F82" },
  { name: "Peach Flush", hex: "#EE8A6C" },
  { name: "Berry Pop", hex: "#C74C78" },
  { name: "Cotton Candy", hex: "#F48BB8" },
  { name: "Sun-Kissed", hex: "#D87358" },
  { name: "Plum Glow", hex: "#A65378" },
];

export const EYESHADOW_COLORS: SwatchOption[] = [
  { name: "None", hex: "none" },
  { name: "Pink Shimmer", hex: "#E69BC2" },
  { name: "Smoky Taupe", hex: "#8A6D68" },
  { name: "Frosty Silver", hex: "#CFD9E8" },
  { name: "Lilac Chrome", hex: "#B99AF2" },
  { name: "Icy Blue", hex: "#8FC4F0" },
  { name: "Rose Berry", hex: "#C95D82" },
  { name: "Bronze Glow", hex: "#B87A52" },
];

export const FACIAL_HAIR_OPTIONS: FacialHairOption[] = [
  { id: "none", label: "Clean Shaven", description: "Smooth clean-shaven look" },
  { id: "stubble", label: "5 O'Clock Shadow", description: "Subtle textured jaw & chin shadow" },
  { id: "mustache", label: "Mustache", description: "Clean sculpted streetwear mustache" },
  { id: "mustache-goatee", label: "Stache + Goatee", description: "Styled mustache with chin goatee" },
  { id: "full-beard", label: "Short Beard", description: "Groomed short beard, jawline & stache" },
];

export const EMOTIONS: EmotionOption[] = [
  {
    id: "baddie",
    label: "Confident",
    emoji: "💅",
    description: "Snatched confident gaze & signature expression",
  },
  {
    id: "happy",
    label: "Happy",
    emoji: "✨",
    description: "Sparkling lifted eyes & warm smile",
  },
  {
    id: "flirty",
    label: "Flirty",
    emoji: "😉",
    description: "Playful wink & cheeky smirk",
  },
  {
    id: "dreamy",
    label: "Dreamy",
    emoji: "☁️",
    description: "Soft relaxed gaze & chill expression",
  },
  {
    id: "surprised",
    label: "Shook",
    emoji: "😮",
    description: "Wide sparkling eyes & surprised O-mouth",
  },
  {
    id: "unbothered",
    label: "Unbothered",
    emoji: "🕶️",
    description: "Cool half-lidded stare & composed look",
  },
];

export const HAIRSTYLES: HairstyleOption[] = [
  {
    id: "twin-braids",
    label: "Twin Braids",
    length: "Long",
    styleTag: "Femme",
    description: "Sleek center-parted twin braids with glossy tendrils",
  },
  {
    id: "flipped-blowout",
    label: "Flipped Blowout",
    length: "Long",
    styleTag: "Femme",
    description: "90s Bratz voluminous glossy hair with dramatic flipped ends",
  },
  {
    id: "hime-bangs",
    label: "Blunt Hime Cut",
    length: "Long",
    styleTag: "Femme",
    description: "Glass-shine blunt bangs with cheek-framing hime locks",
  },
  {
    id: "sleek-clips",
    label: "Sleek + Gold Clips",
    length: "Long",
    styleTag: "Femme",
    description: "Ultra-long silky straight glass hair with Y2K gold snap clips",
  },
  {
    id: "high-bun-tendrils",
    label: "High Bun & Tendrils",
    length: "Short",
    styleTag: "Femme",
    description: "Sculpted high swirl top bun with wispy face-framing strands",
  },
  {
    id: "locs-cap",
    label: "Locs + Street Cap",
    length: "Short",
    styleTag: "Masc",
    description: "Textured freeform locs peeking under an olive streetwear cap",
  },
  {
    id: "rebel-quiff",
    label: "Rebel Comb-Over",
    length: "Short",
    styleTag: "Masc",
    description: "New-age James Dean side-part sweep with effortless front volume",
  },
  {
    id: "dread-fringe",
    label: "Dreadlock Fringe",
    length: "Short",
    styleTag: "Masc",
    description: "Cascading textured locs draped forward across the brow & sides",
  },
  {
    id: "liberty-spikes",
    label: "Liberty Spikes",
    length: "Short",
    styleTag: "Masc",
    description: "Iconic bold rockstar punk spikes fanning dramatically outward",
  },
];

export const OUTFITS: OutfitOption[] = [
  {
    id: "chrome-street",
    label: "Chrome Street",
    maleLabel: "Tactical Streetwear",
    tagline: "Iridescent Puffer + Wide Denim",
    maleTagline: "Oversized Black Tee + Camo Vest & Cargo",
    description:
      "Metallic chrome puffer vest layered over a sleek black top, oversized dark wide-leg pants, and chunky platform boots.",
    maleDescription:
      "Boxy heavyweight black tee layered with an olive camo tactical utility vest, baggy camo cargo pants, and chunky street kicks.",
    accent: "#B8D4E8",
  },
  {
    id: "gallery-luxe",
    label: "Gallery Luxe",
    maleLabel: "Varsity Street",
    tagline: "Puffy Cream Bomber + Streetwear",
    maleTagline: "Heavyweight Bomber + Tech Cargo",
    description:
      "Glossy inflatable cream-white jacket with lilac chrome accents, tailored wide trousers, and futuristic sneakers.",
    maleDescription:
      "Broad athletic cream & charcoal varsity bomber layered over a dark crewneck tee, relaxed slate cargo pants, and high-top sneakers.",
    accent: "#DDD6F3",
  },
];

export const DEFAULT_PERSONAS: Persona[] = [
  {
    id: "persona-nova",
    name: "Nova",
    vibe: "Y2K Chrome Muse",
    bodyType: "female",
    skinTone: "#CF9472",
    eyeColor: "#76805A",
    hairstyle: "twin-braids",
    hairColor: "#A8E62E",
    outfit: "chrome-street",
    emotion: "baddie",
    facialHair: "none",
    makeup: {
      lipColor: "#E67996",
      blushColor: "#E86F82",
      blushIntensity: "doll",
      eyeshadowColor: "#E69BC2",
      faceDetail: "freckles",
    },
    createdAt: 1700000001000,
  },
  {
    id: "persona-chloe",
    name: "Mila",
    vibe: "90s Blowout Doll",
    bodyType: "female",
    skinTone: "#F0C8B4",
    eyeColor: "#76805A",
    hairstyle: "flipped-blowout",
    hairColor: "#3B251D",
    outfit: "gallery-luxe",
    emotion: "baddie",
    facialHair: "none",
    makeup: {
      lipColor: "#D69A8C",
      blushColor: "#EE8A6C",
      blushIntensity: "doll",
      eyeshadowColor: "#8A6D68",
      faceDetail: "freckles",
    },
    createdAt: 1700000002000,
  },
  {
    id: "persona-onyx",
    name: "Onyx",
    vibe: "Cyber Hime Icon",
    bodyType: "female",
    skinTone: "#F7DCD0",
    eyeColor: "#98A7B8",
    hairstyle: "hime-bangs",
    hairColor: "#141418",
    outfit: "chrome-street",
    emotion: "unbothered",
    facialHair: "none",
    makeup: {
      lipColor: "#7A1F40",
      blushColor: "#C74C78",
      blushIntensity: "soft",
      eyeshadowColor: "#C95D82",
      faceDetail: "beauty-mark",
    },
    createdAt: 1700000003000,
  },
  {
    id: "persona-kairo",
    name: "Kairo",
    vibe: "Streetwear Creative",
    bodyType: "male",
    skinTone: "#945B3E",
    eyeColor: "#3B2214",
    hairstyle: "locs-cap",
    hairColor: "#141418",
    outfit: "chrome-street",
    emotion: "baddie",
    facialHair: "mustache-goatee",
    makeup: { ...DEFAULT_MAKEUP_MALE },
    createdAt: 1700000004000,
  },
];

export const WORLD_ZONES: WorldZone[] = [
  {
    id: "hero-stage",
    title: "Main Stage",
    subtitle: "Welcome to the Interactive Studio",
    badge: "ABOUT",
    position: [0, 0, -5.6],
    radius: 2.8,
    accent: "#B59AF5",
    description:
      "Step inside a living 3D website where visitors explore as their own customizable personas. Customize this section with your brand story, announcements, or featured video reel.",
    highlights: [
      { label: "Experience", value: "3D Walkable Showroom" },
      { label: "Personas", value: "Unlimited Saved Looks" },
      { label: "Navigation", value: "WASD or Click-to-Walk" },
    ],
    ctaLabel: "Open Studio Wardrobe",
  },
  {
    id: "lookbook-pedestal",
    title: "Chrome Lookbook",
    subtitle: "Digital Fashion & Drops",
    badge: "LOOKBOOK",
    position: [5.4, 0, -0.8],
    radius: 2.5,
    accent: "#88C9E8",
    description:
      "Inspired by sculptural metallic fashion accessories. Showcase your featured products, digital wearables, shop drops, or curated collections right here.",
    highlights: [
      { label: "Featured Piece", value: "Iridescent Chrome Bag" },
      { label: "Capsule 01", value: "Chrome Street & Gallery Luxe" },
      { label: "Availability", value: "Try On in Studio" },
    ],
    ctaLabel: "Try Outfits in Studio",
  },
  {
    id: "portfolio-wall",
    title: "Gallery Wall",
    subtitle: "Featured Work & Projects",
    badge: "WORK",
    position: [-5.4, 0, -0.8],
    radius: 2.5,
    accent: "#A8E62E",
    description:
      "Walk along the floating glossy frames to explore creative projects, case studies, photography, or links. Replace these cards with your own portfolio links and media.",
    highlights: [
      { label: "Project 01", value: "Interactive Identity World" },
      { label: "Project 02", value: "Glossy 3D Character System" },
      { label: "Project 03", value: "Inflatable Gallery Space" },
    ],
    ctaLabel: "Continue Exploring",
  },
  {
    id: "persona-lounge",
    title: "Persona Lounge",
    subtitle: "Your Saved Alters Hang Out Here",
    badge: "PERSONAS",
    position: [0, 0, 5.2],
    radius: 2.8,
    accent: "#F279B4",
    description:
      "Every persona you build and name lives right here in your gallery lounge. Swap into any of your saved personas anytime or create a brand-new alter ego.",
    highlights: [
      { label: "Saved Locally", value: "Instant Persona Switching" },
      { label: "Live Presence", value: "Other Personas Appear Here" },
      { label: "Identity", value: "Name & Style Each Alter" },
    ],
    ctaLabel: "Manage Personas",
  },
];

const STORAGE_KEY = "persona_world_saved_personas_v3";
const ACTIVE_ID_KEY = "persona_world_active_persona_v3";

export function normalizePersona(raw: Partial<Persona>, idx: number): Persona {
  const bodyType: BodyType = raw.bodyType === "male" ? "male" : "female";
  const validHairIds = new Set(HAIRSTYLES.map((h) => h.id));
  const legacyHairMap: Record<string, HairstyleId> = {
    "short-locs": "dread-fringe",
    "high-top-fade": "rebel-quiff",
    "modern-fade": "rebel-quiff",
    "cornrows-fade": "rebel-quiff",
    "curtain-crop": "rebel-quiff",
  };
  const rawHair = raw.hairstyle as string | undefined;
  const hairstyle: HairstyleId =
    rawHair && validHairIds.has(rawHair as HairstyleId)
      ? (rawHair as HairstyleId)
      : rawHair && legacyHairMap[rawHair]
      ? legacyHairMap[rawHair]
      : bodyType === "male"
      ? "locs-cap"
      : "flipped-blowout";
  const defaultMakeup =
    bodyType === "female" ? DEFAULT_MAKEUP_FEMALE : DEFAULT_MAKEUP_MALE;

  return {
    id: raw.id || `persona-migrated-${idx}`,
    name: raw.name || `Persona ${idx + 1}`,
    vibe: raw.vibe || "Digital Alter",
    bodyType,
    skinTone: raw.skinTone || "#E2AF92",
    eyeColor: raw.eyeColor || "#76805A",
    hairstyle,
    hairColor: raw.hairColor || "#3B251D",
    outfit: raw.outfit === "gallery-luxe" ? "gallery-luxe" : "chrome-street",
    emotion: raw.emotion || "baddie",
    facialHair: raw.facialHair || (bodyType === "male" ? "mustache-goatee" : "none"),
    makeup: {
      lipColor: raw.makeup?.lipColor || defaultMakeup.lipColor,
      blushColor: raw.makeup?.blushColor || defaultMakeup.blushColor,
      blushIntensity: raw.makeup?.blushIntensity || defaultMakeup.blushIntensity,
      eyeshadowColor: raw.makeup?.eyeshadowColor || defaultMakeup.eyeshadowColor,
      faceDetail: raw.makeup?.faceDetail || defaultMakeup.faceDetail,
    },
    createdAt: raw.createdAt || Date.now(),
  };
}

export function loadSavedPersonas(): Persona[] {
  if (typeof window === "undefined") return DEFAULT_PERSONAS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSONAS;
    const parsed = JSON.parse(raw) as Partial<Persona>[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PERSONAS;
    return parsed.map((p, i) => normalizePersona(p, i));
  } catch {
    return DEFAULT_PERSONAS;
  }
}

export function persistPersonas(personas: Persona[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(personas));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActivePersonaId(): string {
  if (typeof window === "undefined") return DEFAULT_PERSONAS[0].id;
  try {
    return window.localStorage.getItem(ACTIVE_ID_KEY) || DEFAULT_PERSONAS[0].id;
  } catch {
    return DEFAULT_PERSONAS[0].id;
  }
}

export function persistActivePersonaId(id: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ACTIVE_ID_KEY, id);
  } catch {
    // Ignore storage errors
  }
}

export function createBlankPersona(count: number): Persona {
  return {
    id: `persona-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: `Persona ${count + 1}`,
    vibe: "New Alter Ego",
    bodyType: "female",
    skinTone: "#F0C8B4",
    eyeColor: "#76805A",
    hairstyle: "flipped-blowout",
    hairColor: "#3B251D",
    outfit: "chrome-street",
    emotion: "baddie",
    facialHair: "none",
    makeup: { ...DEFAULT_MAKEUP_FEMALE },
    createdAt: Date.now(),
  };
}
