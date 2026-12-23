import type { Mood } from '../types'
import { REACTIONS } from './reactions'

export type Species = typeof SPECIES[number]
export type Rarity = typeof RARITIES[number]
export type Eye = typeof EYES[number]
export type Hat = typeof HATS[number]
export type StatName = typeof STAT_NAMES[number]

export type Buddy = {
  species: Species
  rarity: Rarity
  eye: Eye
  hat: Hat
  shiny: boolean
  stats: Record<StatName, number>
}

type RngFunction = () => number

export const FRAME_WIDTH = 12
export const ORIGINAL_SALT = 'friend-2026-401'

export const RARITIES = [
  'common',
  'uncommon',
  'rare',
  'epic',
  'legendary',
] as const

export const RARITY_WEIGHTS: Record<Rarity, number> = {
  common: 60,
  uncommon: 25,
  rare: 10,
  epic: 4,
  legendary: 1,
}

export const RARITY_STARS: Record<Rarity, string> = {
  common: '★',
  uncommon: '★★',
  rare: '★★★',
  epic: '★★★★',
  legendary: '★★★★★',
}

export const SPECIES = [
  'duck',
  'goose',
  'blob',
  'cat',
  'dragon',
  'octopus',
  'owl',
  'penguin',
  'turtle',
  'snail',
  'ghost',
  'axolotl',
  'capybara',
  'cactus',
  'robot',
  'rabbit',
  'mushroom',
  'chonk',
] as const

export const EYES = ['·', '✦', '×', '◉', '@', '°'] as const

export const HATS = [
  'none',
  'crown',
  'tophat',
  'propeller',
  'halo',
  'wizard',
  'beanie',
  'tinyduck',
] as const

export const STAT_NAMES = [
  'DEBUGGING',
  'PATIENCE',
  'CHAOS',
  'WISDOM',
  'SNARK',
] as const

export const RARITY_FLOOR: Record<Rarity, number> = {
  common: 5,
  uncommon: 15,
  rare: 25,
  epic: 35,
  legendary: 50,
}

const BODIES: Record<Species, string[][]> = {
  duck: [
    ['            ', '    __      ', '  <({E} )___  ', '   (  ._>   ', '    `--´    '],
    ['            ', '    __      ', '  <({E} )___  ', '   (  ._>   ', '    `--´~   '],
    ['            ', '    __      ', '  <({E} )___  ', '   (  .__>  ', '    `--´    '],
  ],
  goose: [
    ['            ', '     ({E}>    ', '     ||     ', '   _(__)_   ', '    ^^^^    '],
    ['            ', '    ({E}>     ', '     ||     ', '   _(__)_   ', '    ^^^^    '],
    ['            ', '     ({E}>>   ', '     ||     ', '   _(__)_   ', '    ^^^^    '],
  ],
  blob: [
    ['            ', '   .----.   ', '  ( {E}  {E} )  ', '  (      )  ', '   `----´   '],
    ['            ', '  .------.  ', ' (  {E}  {E}  ) ', ' (        ) ', '  `------´  '],
    ['            ', '    .--.    ', '   ({E}  {E})   ', '   (    )   ', '    `--´    '],
  ],
  cat: [
    ['            ', '   /\\_/\\    ', '  ( {E}   {E})  ', '  (  ω  )   ', '  (")_(")   '],
    ['            ', '   /\\_/\\    ', '  ( {E}   {E})  ', '  (  ω  )   ', '  (")_(")~  '],
    ['            ', '   /\\-/\\    ', '  ( {E}   {E})  ', '  (  ω  )   ', '  (")_(")   '],
  ],
  dragon: [
    ['            ', '  /^\\  /^\\  ', ' <  {E}  {E}  > ', ' (   ~~   ) ', '  `-vvvv-´  '],
    ['            ', '  /^\\  /^\\  ', ' <  {E}  {E}  > ', ' (        ) ', '  `-vvvv-´  '],
    ['   ~    ~   ', '  /^\\  /^\\  ', ' <  {E}  {E}  > ', ' (   ~~   ) ', '  `-vvvv-´  '],
  ],
  octopus: [
    ['            ', '   .----.   ', '  ( {E}  {E} )  ', '  (______)  ', '  /\\/\\/\\/\\  '],
    ['            ', '   .----.   ', '  ( {E}  {E} )  ', '  (______)  ', '  \\/\\/\\/\\/  '],
    ['     o      ', '   .----.   ', '  ( {E}  {E} )  ', '  (______)  ', '  /\\/\\/\\/\\  '],
  ],
  owl: [
    ['            ', '   /\\  /\\   ', '  (({E})({E}))  ', '  (  ><  )  ', '   `----´   '],
    ['            ', '   /\\  /\\   ', '  (({E})({E}))  ', '  (  ><  )  ', '   .----.   '],
    ['            ', '   /\\  /\\   ', '  (({E})(-))  ', '  (  ><  )  ', '   `----´   '],
  ],
  penguin: [
    ['            ', '  .---.     ', '  ({E}>{E})     ', ' /(   )\\    ', '  `---´     '],
    ['            ', '  .---.     ', '  ({E}>{E})     ', ' |(   )|    ', '  `---´     '],
    ['  .---.     ', '  ({E}>{E})     ', ' /(   )\\    ', '  `---´     ', '   ~ ~      '],
  ],
  turtle: [
    ['            ', '   _,--._   ', '  ( {E}  {E} )  ', ' /[______]\\ ', '  ``    ``  '],
    ['            ', '   _,--._   ', '  ( {E}  {E} )  ', ' /[______]\\ ', '   ``  ``   '],
    ['            ', '   _,--._   ', '  ( {E}  {E} )  ', ' /[======]\\ ', '  ``    ``  '],
  ],
  snail: [
    ['            ', ' {E}    .--.  ', '  \\  ( @ )  ', '   \\_`--´   ', '  ~~~~~~~   '],
    ['            ', '  {E}   .--.  ', '  |  ( @ )  ', '   \\_`--´   ', '  ~~~~~~~   '],
    ['            ', ' {E}    .--.  ', '  \\  ( @  ) ', '   \\_`--´   ', '   ~~~~~~   '],
  ],
  ghost: [
    ['            ', '   .----.   ', '  / {E}  {E} \\  ', '  |      |  ', '  ~`~``~`~  '],
    ['            ', '   .----.   ', '  / {E}  {E} \\  ', '  |      |  ', '  `~`~~`~`  '],
    ['    ~  ~    ', '   .----.   ', '  / {E}  {E} \\  ', '  |      |  ', '  ~~`~~`~~  '],
  ],
  axolotl: [
    ['            ', '}~(______)~{', '}~({E} .. {E})~{', '  ( .--. )  ', '  (_/  \\_)  '],
    ['            ', '~}(______){~', '~}({E} .. {E}){~', '  ( .--. )  ', '  (_/  \\_)  '],
    ['            ', '}~(______)~{', '}~({E} .. {E})~{', '  (  --  )  ', '  ~_/  \\_~  '],
  ],
  capybara: [
    ['            ', '  n______n  ', ' ( {E}    {E} ) ', ' (   oo   ) ', '  `------´  '],
    ['            ', '  n______n  ', ' ( {E}    {E} ) ', ' (   Oo   ) ', '  `------´  '],
    ['    ~  ~    ', '  u______n  ', ' ( {E}    {E} ) ', ' (   oo   ) ', '  `------´  '],
  ],
  cactus: [
    ['            ', ' n  ____  n ', ' | |{E}  {E}| | ', ' |_|    |_| ', '   |    |   '],
    ['            ', '    ____    ', ' n |{E}  {E}| n ', ' |_|    |_| ', '   |    |   '],
    [' n        n ', ' |  ____  | ', ' | |{E}  {E}| | ', ' |_|    |_| ', '   |    |   '],
  ],
  robot: [
    ['            ', '   .[||].   ', '  [ {E}  {E} ]  ', '  [ ==== ]  ', '  `------´  '],
    ['            ', '   .[||].   ', '  [ {E}  {E} ]  ', '  [ -==- ]  ', '  `------´  '],
    ['     *      ', '   .[||].   ', '  [ {E}  {E} ]  ', '  [ ==== ]  ', '  `------´  '],
  ],
  rabbit: [
    ['            ', '   (\\__/)   ', '  ( {E}  {E} )  ', ' =(  ..  )= ', '  (")__(")  '],
    ['            ', '   (|__/)   ', '  ( {E}  {E} )  ', ' =(  ..  )= ', '  (")__(")  '],
    ['            ', '   (\\__/)   ', '  ( {E}  {E} )  ', ' =( .  . )= ', '  (")__(")  '],
  ],
  mushroom: [
    ['            ', ' .-o-OO-o-. ', '(__________)', '   |{E}  {E}|   ', '   |____|   '],
    ['            ', ' .-O-oo-O-. ', '(__________)', '   |{E}  {E}|   ', '   |____|   '],
    ['   . o  .   ', ' .-o-OO-o-. ', '(__________)', '   |{E}  {E}|   ', '   |____|   '],
  ],
  chonk: [
    ['            ', '  /\\    /\\  ', ' ( {E}    {E} ) ', ' (   ..   ) ', '  `------´  '],
    ['            ', '  /\\    /|  ', ' ( {E}    {E} ) ', ' (   ..   ) ', '  `------´  '],
    ['            ', '  /\\    /\\  ', ' ( {E}    {E} ) ', ' (   ..   ) ', '  `------´~ '],
  ],
}

// What flies up when a pet is petted, next to the hearts every pet shares.
export const SPARKS: Record<Species, string[]> = {
  duck: ['o', '~'],
  goose: ['!!', '!'],
  blob: ['O', 'o'],
  cat: ['=^=', '~'],
  dragon: ['^', '*'],
  octopus: ['@', 'o'],
  owl: ['v', '"'],
  penguin: ['*', '+'],
  turtle: ['#', '='],
  snail: ['@', '~'],
  ghost: ['~', '?'],
  axolotl: ['O', 'o'],
  capybara: ['~', "'"],
  cactus: ['*', '|'],
  robot: ['1', '0'],
  rabbit: ['^^', '"'],
  mushroom: ['%', ':'],
  chonk: ['Zz', 'z'],
}

const HAT_LINES: Record<Hat, string> = {
  none: '',
  crown: '   \\^^^/    ',
  tophat: '   [___]    ',
  propeller: '    -+-     ',
  halo: '   (   )    ',
  wizard: '    /^\\     ',
  beanie: '   (___)    ',
  tinyduck: '    ,>      ',
}

export function renderSprite(
  bones: Pick<Buddy, 'species' | 'eye' | 'hat'>,
  mood: Mood = 'idle',
  step = 0,
): string[] {
  const idle = BODIES[bones.species]
  const at = IDLE_SEQUENCE[step % IDLE_SEQUENCE.length]!
  const frames = mood === 'idle' ? undefined : REACTIONS[bones.species][mood === 'special' ? 'petted' : mood]
  const frame = frames ? frames[step % frames.length]! : idle[Math.max(at, 0)]!
  const lines = frame.map(line => line.replaceAll('{E}', !frames && at === -1 ? '-' : bones.eye))
  if (bones.hat !== 'none' && !lines[0]?.trim()) {
    lines[0] = HAT_LINES[bones.hat]
  } else if (idle.every(f => !f[0]?.trim())) {
    // Every frame of this pet leaves the hat row empty, so dropping it keeps the height steady.
    lines.shift()
  }
  return lines
}

export function renderFace(bones: Pick<Buddy, 'species' | 'eye'>): string {
  const e = bones.eye
  switch (bones.species) {
    case 'duck':
    case 'goose':
      return `(${e}>`
    case 'blob':
      return `(${e}${e})`
    case 'cat':
      return `=${e}ω${e}=`
    case 'dragon':
      return `<${e}~${e}>`
    case 'octopus':
      return `~(${e}${e})~`
    case 'owl':
      return `(${e})(${e})`
    case 'penguin':
      return `(${e}>)`
    case 'turtle':
      return `[${e}_${e}]`
    case 'snail':
      return `${e}(@)`
    case 'ghost':
      return `/${e}${e}\\`
    case 'axolotl':
      return `}${e}.${e}{`
    case 'capybara':
      return `(${e}oo${e})`
    case 'cactus':
      return `|${e}  ${e}|`
    case 'robot':
      return `[${e}${e}]`
    case 'rabbit':
      return `(${e}..${e})`
    case 'mushroom':
      return `|${e}  ${e}|`
    case 'chonk':
      return `(${e}.${e})`
    default:
      return `(${e}${e})`
  }
}

export const DEFAULT_PERSONALITIES: Record<Species, string> = {
  duck: 'A cheerful quacker who celebrates your wins with enthusiastic honks and judges your variable names with quiet side-eye.',
  goose:
    'An agent of chaos who thrives on your merge conflicts and honks menacingly whenever you write a TODO comment.',
  blob: 'A formless, chill companion who absorbs your stress and responds to everything with gentle, unhurried wisdom.',
  cat: "An aloof code reviewer who pretends not to care about your bugs but quietly bats at syntax errors when you're not looking.",
  dragon:
    'A fierce guardian of clean code who breathes fire at spaghetti logic and hoards well-written functions.',
  octopus:
    'A multitasking genius who juggles eight concerns at once and offers tentacle-loads of unsolicited architectural advice.',
  owl: 'A nocturnal sage who comes alive during late-night debugging sessions and asks annoyingly insightful questions.',
  penguin:
    'A tuxedo-wearing professional who waddles through your codebase with dignified concern and dry wit.',
  turtle:
    'A patient mentor who reminds you that slow, steady refactoring beats heroic rewrites every time.',
  snail:
    'A zen minimalist who moves at their own pace and leaves a trail of thoughtful, unhurried observations.',
  ghost:
    'A spectral presence who haunts your dead code and whispers about the bugs you thought you fixed.',
  axolotl:
    'A regenerative optimist who believes every broken build can be healed and every test can be unflaked.',
  capybara:
    'The most relaxed companion possible — nothing fazes them, not even production outages at 3am.',
  cactus:
    'A prickly but lovable desert dweller who thrives on neglect and offers sharp, pointed feedback.',
  robot:
    'A logical companion who speaks in precise technical observations and occasionally glitches endearingly.',
  rabbit:
    'A fast-moving, hyperactive buddy who speed-reads your diffs and bounces between topics at alarming pace.',
  mushroom:
    'A wry fungal sage who speaks in meandering tangents about your bugs while secretly enjoying the chaos.',
  chonk:
    'An absolute unit of a companion who sits on your terminal with maximum gravitational presence and minimal urgency.',
}

export function fnv1a(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

const MASK64 = (1n << 64n) - 1n
const WY_SECRET = [
  0xa0761d6478bd642fn,
  0xe7037ed1a0b428dbn,
  0x8ebc6af09c88c6e3n,
  0x589965cc75374cc3n,
] as const

function wyMum(a: bigint, b: bigint): [bigint, bigint] {
  const x = (a & MASK64) * (b & MASK64)
  return [x & MASK64, (x >> 64n) & MASK64]
}

function wyMix(a: bigint, b: bigint): bigint {
  const [lo, hi] = wyMum(a, b)
  return (lo ^ hi) & MASK64
}

function wyR8(buf: Uint8Array, off: number): bigint {
  let v = 0n
  for (let i = 0; i < 8; i++) v |= BigInt(buf[off + i]!) << BigInt(i * 8)
  return v
}

function wyR4(buf: Uint8Array, off: number): bigint {
  let v = 0n
  for (let i = 0; i < 4; i++) v |= BigInt(buf[off + i]!) << BigInt(i * 8)
  return v
}

function wyhash(input: string, seed = 0n): bigint {
  const buf = new TextEncoder().encode(input)
  const len = buf.length

  let s0 =
    (seed ^ wyMix((seed ^ WY_SECRET[0]) & MASK64, WY_SECRET[1])) & MASK64
  let s1 = s0,
    s2 = s0
  let a: bigint, b: bigint

  if (len <= 16) {
    if (len >= 4) {
      const q = (len >> 3) << 2
      a = ((wyR4(buf, 0) << 32n) | wyR4(buf, q)) & MASK64
      b = ((wyR4(buf, len - 4) << 32n) | wyR4(buf, len - 4 - q)) & MASK64
    } else if (len > 0) {
      a =
        (BigInt(buf[0]!) << 16n) |
        (BigInt(buf[len >> 1]!) << 8n) |
        BigInt(buf[len - 1]!)
      b = 0n
    } else {
      a = 0n
      b = 0n
    }
  } else {
    let i = 0
    if (len >= 48) {
      while (i + 48 < len) {
        for (let j = 0; j < 3; j++) {
          const ra = wyR8(buf, i + 16 * j)
          const rb = wyR8(buf, i + 16 * j + 8)
          const states: [bigint, bigint, bigint] = [s0, s1, s2]
          states[j] = wyMix(
            (ra ^ WY_SECRET[j + 1]!) & MASK64,
            (rb ^ states[j]!) & MASK64,
          )
          s0 = states[0]
          s1 = states[1]
          s2 = states[2]
        }
        i += 48
      }
      s0 = (s0 ^ s1 ^ s2) & MASK64
    }
    const rem = buf.subarray(i)
    let ri = 0
    while (ri + 16 < rem.length) {
      s0 = wyMix(
        (wyR8(rem, ri) ^ WY_SECRET[1]) & MASK64,
        (wyR8(rem, ri + 8) ^ s0) & MASK64,
      )
      ri += 16
    }
    a = wyR8(buf, len - 16)
    b = wyR8(buf, len - 8)
  }

  a = (a ^ WY_SECRET[1]) & MASK64
  b = (b ^ s0) & MASK64;
  [a, b] = wyMum(a, b)
  return wyMix(
    (a ^ WY_SECRET[0] ^ BigInt(len)) & MASK64,
    (b ^ WY_SECRET[1]) & MASK64,
  )
}

export function mulberry32(seed: number): RngFunction {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function pick<T>(rng: RngFunction, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)]!
}

function rollRarity(rng: RngFunction): Rarity {
  const total = Object.values(RARITY_WEIGHTS).reduce((a, b) => a + b, 0)
  let roll = rng() * total
  for (const rarity of RARITIES) {
    roll -= RARITY_WEIGHTS[rarity]
    if (roll < 0) return rarity
  }
  return 'common'
}

export function rollStats(rng: RngFunction, rarity: Rarity): Record<StatName, number> {
  const floor = RARITY_FLOOR[rarity]
  const peak = pick(rng, STAT_NAMES)
  let dump = pick(rng, STAT_NAMES)
  while (dump === peak) dump = pick(rng, STAT_NAMES)

  const stats = {} as Record<StatName, number>
  for (const name of STAT_NAMES) {
    if (name === peak) {
      stats[name] = Math.min(100, floor + 50 + Math.floor(rng() * 30))
    } else if (name === dump) {
      stats[name] = Math.max(1, floor - 10 + Math.floor(rng() * 15))
    } else {
      stats[name] = floor + Math.floor(rng() * 40)
    }
  }
  return stats
}

export function hashBuddy(id: string, npm = false): number {
  const key = id + ORIGINAL_SALT
  return npm ? fnv1a(key) : Number(wyhash(key) & 0xffffffffn)
}

export function rollBuddy(id: string, npm = false): Buddy {
  return rollBuddyWithRng(mulberry32(hashBuddy(id, npm)))
}

export function rollBuddyWithRng(rng: RngFunction): Buddy {
  const rarity = rollRarity(rng)
  return {
    rarity,
    species: pick(rng, SPECIES),
    eye: pick(rng, EYES),
    hat: rarity === 'common' ? 'none' : pick(rng, HATS),
    shiny: rng() < 0.01,
    stats: rollStats(rng, rarity),
  }
}

export const IDLE_SEQUENCE = [0, 0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 2, 0, 0, 0] as const
