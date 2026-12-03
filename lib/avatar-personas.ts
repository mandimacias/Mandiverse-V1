export type BodyType = "female" | "male";

export type HairstyleId =
  | "twin-braids"
  | "space-buns"
  | "spiky-updo"
  | "sleek-bob"
  | "curtain-crop"
  | "modern-fade";

export type OutfitId = "chrome-street" | "gallery-luxe";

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
  description: string;
}

export interface OutfitOption {
  id: OutfitId;
  label: string;
  tagline: string;
  description: string;
  accent: string;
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
  { name: "Emerald", hex: "#4EA057" },
  { name: "Warm Hazel", hex: "#8B6239" },
  { name: "Deep Espresso", hex: "#3B2214" },
  { name: "Honey Amber", hex: "#C88A32" },
  { name: "Glacier Blue", hex: "#5A9FD4" },
  { name: "Lilac Violet", hex: "#8F6AD8" },
  { name: "Chrome Grey", hex: "#8C9AA8" },
  { name: "Jade Mint", hex: "#4DB8A0" },
];

export const HAIR_COLORS: SwatchOption[] = [
  { name: "Neon Lime", hex: "#A8E62E" },
  { name: "Platinum", hex: "#F1E8CE" },
  { name: "Jet Black", hex: "#16161B" },
  { name: "Espresso", hex: "#3A251B" },
  { name: "Chestnut", hex: "#7C4B32" },
  { name: "Copper Flame", hex: "#C45B2C" },
  { name: "Bubblegum", hex: "#F279B4" },
  { name: "Chrome Silver", hex: "#C8D1DC" },
  { name: "Electric Cobalt", hex: "#3B6BF0" },
  { name: "Lavender Ice", hex: "#B59AF5" },
];

export const HAIRSTYLES: HairstyleOption[] = [
  {
    id: "twin-braids",
    label: "Twin Braids",
    length: "Long",
    description: "Center-parted glossy twin braids with face-framing tendrils",
  },
  {
    id: "space-buns",
    label: "Space Buns & Waves",
    length: "Long",
    description: "High sculpted twin buns with cascading glossy waves",
  },
  {
    id: "spiky-updo",
    label: "Spiky Half-Up",
    length: "Long",
    description: "Y2K sleek crown with spiky top bun and long straight locks",
  },
  {
    id: "sleek-bob",
    label: "Sleek Chin Bob",
    length: "Short",
    description: "Sharp glossy chin-length bob with curved sculpted ends",
  },
  {
    id: "curtain-crop",
    label: "Curtain Crop",
    length: "Short",
    description: "Textured middle-parted short crop with soft layered volume",
  },
  {
    id: "modern-fade",
    label: "Modern Fade",
    length: "Short",
    description: "Clean sculpted short taper fade with soft crown texture",
  },
];

export const OUTFITS: OutfitOption[] = [
  {
    id: "chrome-street",
    label: "Chrome Street",
    tagline: "Iridescent Puffer + Wide Denim",
    description:
      "Metallic chrome puffer vest layered over a sleek black top, oversized dark wide-leg pants, and chunky platform boots.",
    accent: "#B8D4E8",
  },
  {
    id: "gallery-luxe",
    label: "Gallery Luxe",
    tagline: "Puffy Cream Bomber + Streetwear",
    description:
      "Glossy inflatable cream-white jacket with lilac chrome accents, tailored wide trousers, and futuristic sneakers.",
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
    eyeColor: "#8B6239",
    hairstyle: "twin-braids",
    hairColor: "#A8E62E",
    outfit: "chrome-street",
    createdAt: 1700000001000,
  },
  {
    id: "persona-pearl",
    name: "Pearl",
    vibe: "Dreamy Studio Icon",
    bodyType: "female",
    skinTone: "#F0C8B4",
    eyeColor: "#4EA057",
    hairstyle: "space-buns",
    hairColor: "#F1E8CE",
    outfit: "gallery-luxe",
    createdAt: 1700000002000,
  },
  {
    id: "persona-onyx",
    name: "Onyx",
    vibe: "Midnight Editorial",
    bodyType: "female",
    skinTone: "#E2AF92",
    eyeColor: "#3B2214",
    hairstyle: "spiky-updo",
    hairColor: "#16161B",
    outfit: "chrome-street",
    createdAt: 1700000003000,
  },
  {
    id: "persona-kairo",
    name: "Kairo",
    vibe: "Gallery Architect",
    bodyType: "male",
    skinTone: "#B57854",
    eyeColor: "#5A9FD4",
    hairstyle: "curtain-crop",
    hairColor: "#16161B",
    outfit: "gallery-luxe",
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

const STORAGE_KEY = "persona_world_saved_personas_v1";
const ACTIVE_ID_KEY = "persona_world_active_persona_v1";

export function loadSavedPersonas(): Persona[] {
  if (typeof window === "undefined") return DEFAULT_PERSONAS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSONAS;
    const parsed = JSON.parse(raw) as Persona[];
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PERSONAS;
    return parsed;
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
    skinTone: "#E2AF92",
    eyeColor: "#4EA057",
    hairstyle: "twin-braids",
    hairColor: "#A8E62E",
    outfit: "chrome-street",
    createdAt: Date.now(),
  };
}
