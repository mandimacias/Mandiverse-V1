export type Persona = {
  id: string
  name: string
  ep: string
  color: number
  hex: string
  tagline: string
  radius: number
  speed: number
  tilt: number
  phase: number
  world?: boolean
}

export const PERSONAS: Persona[] = [
  {
    id: "sixteen",
    name: "SIXTEEN",
    ep: "Make Me Your Star",
    color: 0xff8fd4,
    hex: "#FF8FD4",
    tagline: "Innocence, hope, and the magic of early dreams.",
    radius: 3.0,
    speed: 0.28,
    tilt: 0.15,
    phase: 0,
    world: true,
  },
  {
    id: "lovesick",
    name: "LOVESICK",
    ep: "Matters of the Heart",
    color: 0xff2e8b,
    hex: "#FF2E8B",
    tagline: "Dreamy, romantic, and a little heartbroken.",
    radius: 3.6,
    speed: -0.2,
    tilt: -0.22,
    phase: 1.6,
    world: false,
  },
  {
    id: "moody",
    name: "MOODY",
    ep: "Toxic",
    color: 0xc4110c,
    hex: "#C4110C",
    tagline: "Raw, unfiltered, and done being polite.",
    radius: 2.7,
    speed: 0.34,
    tilt: 0.35,
    phase: 3.2,
    world: false,
  },
  {
    id: "midnight",
    name: "MIDNIGHT",
    ep: "Guess the Party's Over Now??",
    color: 0x4536d6,
    hex: "#4536D6",
    tagline: "Glittering chaos and the high before the fall.",
    radius: 4.1,
    speed: -0.16,
    tilt: -0.08,
    phase: 4.7,
    world: false,
  },
]
