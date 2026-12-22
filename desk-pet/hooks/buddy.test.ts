import { expect, test } from 'claude-code/testing'

import { EYES, HATS, IDLE_SEQUENCE, RARITIES, SPECIES, hashBuddy, mulberry32, renderSprite, rollBuddy, rollBuddyWithRng } from './buddy'

const vectors = [
  { id: "anon",
    native: {"hash": 3162460961, "rarity": "uncommon", "species": "rabbit", "eye": "°", "hat": "propeller", "shiny": false, "stats": {"DEBUGGING": 19, "PATIENCE": 40, "CHAOS": 52, "WISDOM": 18, "SNARK": 77}},
    npm: {"hash": 534526950, "rarity": "epic", "species": "robot", "eye": "@", "hat": "beanie", "shiny": false, "stats": {"DEBUGGING": 48, "PATIENCE": 54, "CHAOS": 36, "WISDOM": 100, "SNARK": 25}} },
  { id: "00000000-0000-4000-8000-000000000000",
    native: {"hash": 3462742803, "rarity": "common", "species": "goose", "eye": "°", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 18, "PATIENCE": 6, "CHAOS": 5, "WISDOM": 55, "SNARK": 13}},
    npm: {"hash": 3980629120, "rarity": "common", "species": "penguin", "eye": "°", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 12, "PATIENCE": 57, "CHAOS": 1, "WISDOM": 38, "SNARK": 24}} },
  { id: "11111111-2222-4333-8444-555555555555",
    native: {"hash": 977066310, "rarity": "common", "species": "turtle", "eye": "✦", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 5, "PATIENCE": 18, "CHAOS": 1, "WISDOM": 70, "SNARK": 12}},
    npm: {"hash": 2492460361, "rarity": "uncommon", "species": "blob", "eye": "·", "hat": "crown", "shiny": false, "stats": {"DEBUGGING": 50, "PATIENCE": 31, "CHAOS": 65, "WISDOM": 13, "SNARK": 33}} },
  { id: "deadbeef-dead-4eef-8ead-beefdeadbeef",
    native: {"hash": 2400633762, "rarity": "common", "species": "blob", "eye": "·", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 23, "PATIENCE": 26, "CHAOS": 68, "WISDOM": 1, "SNARK": 23}},
    npm: {"hash": 2934931554, "rarity": "uncommon", "species": "owl", "eye": "×", "hat": "halo", "shiny": false, "stats": {"DEBUGGING": 17, "PATIENCE": 15, "CHAOS": 85, "WISDOM": 28, "SNARK": 15}} },
  { id: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    native: {"hash": 2318005083, "rarity": "uncommon", "species": "robot", "eye": "@", "hat": "wizard", "shiny": false, "stats": {"DEBUGGING": 78, "PATIENCE": 11, "CHAOS": 49, "WISDOM": 51, "SNARK": 18}},
    npm: {"hash": 1276477488, "rarity": "uncommon", "species": "capybara", "eye": "@", "hat": "wizard", "shiny": false, "stats": {"DEBUGGING": 73, "PATIENCE": 34, "CHAOS": 19, "WISDOM": 36, "SNARK": 26}} },
  { id: "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
    native: {"hash": 3184931746, "rarity": "common", "species": "dragon", "eye": "°", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 36, "PATIENCE": 77, "CHAOS": 30, "WISDOM": 14, "SNARK": 1}},
    npm: {"hash": 4068035344, "rarity": "common", "species": "mushroom", "eye": "◉", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 73, "PATIENCE": 10, "CHAOS": 8, "WISDOM": 24, "SNARK": 1}} },
  { id: "00000000-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 2655974007, "rarity": "common", "species": "blob", "eye": "°", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 74, "PATIENCE": 6, "CHAOS": 6, "WISDOM": 8, "SNARK": 9}},
    npm: {"hash": 4088891429, "rarity": "uncommon", "species": "duck", "eye": "·", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 37, "PATIENCE": 33, "CHAOS": 26, "WISDOM": 65, "SNARK": 15}} },
  { id: "00000001-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 2716469334, "rarity": "common", "species": "duck", "eye": "°", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 55, "PATIENCE": 42, "CHAOS": 19, "WISDOM": 12, "SNARK": 2}},
    npm: {"hash": 134190704, "rarity": "rare", "species": "rabbit", "eye": "·", "hat": "beanie", "shiny": false, "stats": {"DEBUGGING": 46, "PATIENCE": 51, "CHAOS": 61, "WISDOM": 25, "SNARK": 100}} },
  { id: "00000002-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 4212854784, "rarity": "common", "species": "snail", "eye": "°", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 11, "PATIENCE": 78, "CHAOS": 3, "WISDOM": 7, "SNARK": 12}},
    npm: {"hash": 2823169451, "rarity": "common", "species": "cat", "eye": "·", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 25, "PATIENCE": 44, "CHAOS": 5, "WISDOM": 2, "SNARK": 60}} },
  { id: "00000003-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 4118788133, "rarity": "common", "species": "ghost", "eye": "◉", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 7, "PATIENCE": 28, "CHAOS": 37, "WISDOM": 72, "SNARK": 44}},
    npm: {"hash": 3350657158, "rarity": "common", "species": "rabbit", "eye": "@", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 7, "PATIENCE": 26, "CHAOS": 34, "WISDOM": 41, "SNARK": 59}} },
  { id: "00000004-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 611230661, "rarity": "common", "species": "axolotl", "eye": "@", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 1, "PATIENCE": 5, "CHAOS": 80, "WISDOM": 9, "SNARK": 35}},
    npm: {"hash": 3693077865, "rarity": "common", "species": "owl", "eye": "×", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 41, "PATIENCE": 64, "CHAOS": 14, "WISDOM": 2, "SNARK": 33}} },
  { id: "00000005-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 2178771075, "rarity": "common", "species": "cat", "eye": "×", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 10, "PATIENCE": 39, "CHAOS": 7, "WISDOM": 81, "SNARK": 1}},
    npm: {"hash": 2517074580, "rarity": "uncommon", "species": "robot", "eye": "✦", "hat": "beanie", "shiny": false, "stats": {"DEBUGGING": 65, "PATIENCE": 34, "CHAOS": 31, "WISDOM": 9, "SNARK": 52}} },
  { id: "00000006-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 2605442795, "rarity": "uncommon", "species": "octopus", "eye": "×", "hat": "beanie", "shiny": false, "stats": {"DEBUGGING": 48, "PATIENCE": 24, "CHAOS": 93, "WISDOM": 16, "SNARK": 18}},
    npm: {"hash": 138938031, "rarity": "rare", "species": "chonk", "eye": "×", "hat": "wizard", "shiny": false, "stats": {"DEBUGGING": 42, "PATIENCE": 27, "CHAOS": 50, "WISDOM": 84, "SNARK": 26}} },
  { id: "00000007-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 3221947810, "rarity": "epic", "species": "robot", "eye": "×", "hat": "beanie", "shiny": false, "stats": {"DEBUGGING": 41, "PATIENCE": 35, "CHAOS": 97, "WISDOM": 51, "SNARK": 43}},
    npm: {"hash": 179963642, "rarity": "uncommon", "species": "blob", "eye": "◉", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 24, "PATIENCE": 36, "CHAOS": 85, "WISDOM": 24, "SNARK": 11}} },
  { id: "00000008-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 1412224852, "rarity": "common", "species": "cat", "eye": "✦", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 73, "PATIENCE": 8, "CHAOS": 3, "WISDOM": 16, "SNARK": 26}},
    npm: {"hash": 4062646909, "rarity": "rare", "species": "cactus", "eye": "×", "hat": "wizard", "shiny": false, "stats": {"DEBUGGING": 34, "PATIENCE": 39, "CHAOS": 27, "WISDOM": 43, "SNARK": 91}} },
  { id: "00000009-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 76491880, "rarity": "rare", "species": "robot", "eye": "✦", "hat": "wizard", "shiny": false, "stats": {"DEBUGGING": 94, "PATIENCE": 26, "CHAOS": 59, "WISDOM": 34, "SNARK": 36}},
    npm: {"hash": 1616973256, "rarity": "uncommon", "species": "ghost", "eye": "✦", "hat": "beanie", "shiny": false, "stats": {"DEBUGGING": 18, "PATIENCE": 23, "CHAOS": 22, "WISDOM": 19, "SNARK": 73}} },
  { id: "00000010-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 4284577397, "rarity": "common", "species": "goose", "eye": "×", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 63, "PATIENCE": 44, "CHAOS": 32, "WISDOM": 16, "SNARK": 1}},
    npm: {"hash": 2576682326, "rarity": "common", "species": "cactus", "eye": "×", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 9, "PATIENCE": 22, "CHAOS": 71, "WISDOM": 34, "SNARK": 2}} },
  { id: "00000011-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 727229562, "rarity": "rare", "species": "turtle", "eye": "°", "hat": "tophat", "shiny": false, "stats": {"DEBUGGING": 83, "PATIENCE": 37, "CHAOS": 29, "WISDOM": 42, "SNARK": 32}},
    npm: {"hash": 4209000891, "rarity": "uncommon", "species": "penguin", "eye": "✦", "hat": "halo", "shiny": false, "stats": {"DEBUGGING": 17, "PATIENCE": 16, "CHAOS": 41, "WISDOM": 30, "SNARK": 85}} },
  { id: "00000012-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 3640133738, "rarity": "common", "species": "capybara", "eye": "×", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 1, "PATIENCE": 25, "CHAOS": 59, "WISDOM": 14, "SNARK": 14}},
    npm: {"hash": 3516817856, "rarity": "common", "species": "chonk", "eye": "@", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 83, "PATIENCE": 9, "CHAOS": 7, "WISDOM": 11, "SNARK": 15}} },
  { id: "00000013-aaaa-4bbb-8ccc-dddddddddddd",
    native: {"hash": 3310885813, "rarity": "uncommon", "species": "axolotl", "eye": "@", "hat": "halo", "shiny": false, "stats": {"DEBUGGING": 54, "PATIENCE": 80, "CHAOS": 22, "WISDOM": 41, "SNARK": 11}},
    npm: {"hash": 4222992629, "rarity": "common", "species": "chonk", "eye": "×", "hat": "none", "shiny": false, "stats": {"DEBUGGING": 33, "PATIENCE": 75, "CHAOS": 19, "WISDOM": 11, "SNARK": 4}} },
]

test('matches all 20 fake accounts with both original hashes', () => {
  expect(vectors.length).toBe(20)
  for (const { id, native, npm } of vectors) {
    for (const [expected, useNpm] of [[native, false], [npm, true]] as const) {
      const { hash, ...traits } = expected
      expect(hashBuddy(id, useNpm)).toBe(hash)
      expect(rollBuddy(id, useNpm)).toEqual(traits)
    }
  }
})

test('rolling with a fixed account seed matches the original pet', () => {
  expect(rollBuddyWithRng(mulberry32(3162460961))).toEqual(rollBuddy('anon'))
})

test('seeded rolls cover every species and follow the original rarity odds', () => {
  const rng = mulberry32(42)
  const rolls = 50_000
  const speciesSeen = new Set<string>()
  const rarityCounts = { common: 0, uncommon: 0, rare: 0, epic: 0, legendary: 0 }
  const bad: string[] = []
  let commonWithHat = 0
  let shiny = 0

  for (let i = 0; i < rolls; i++) {
    const buddy = rollBuddyWithRng(rng)
    speciesSeen.add(buddy.species)
    rarityCounts[buddy.rarity]++
    if (buddy.rarity === 'common' && buddy.hat !== 'none') commonWithHat++
    if (buddy.shiny) shiny++
  }
  for (const species of SPECIES) {
    if (!speciesSeen.has(species)) bad.push('Missing species ' + species)
  }
  const weights = { common: 60, uncommon: 25, rare: 10, epic: 4, legendary: 1 }
  for (const rarity of RARITIES) {
    const percent = rarityCounts[rarity] * 100 / rolls
    if (Math.abs(percent - weights[rarity]) > 0.75) bad.push(rarity + ' share was ' + percent + '%')
  }
  if (commonWithHat) bad.push(commonWithHat + ' common pets had hats')
  const shinyPercent = shiny * 100 / rolls
  if (Math.abs(shinyPercent - 1) > 0.2) bad.push('Shiny share was ' + shinyPercent + '%')

  expect(bad).toEqual([])
})

test('every species, mood, eye and hat fits twelve columns and keeps its height', () => {
  const bad: string[] = []
  for (const species of SPECIES) {
    for (const hat of HATS) {
      for (const eye of EYES) {
        const height = renderSprite({ species, eye, hat }).length
        if (height > 5) bad.push(species + ' is too tall')
        for (const mood of ['idle', 'working', 'happy', 'worried', 'talking', 'petted', 'special'] as const) {
          for (let step = 0; step < IDLE_SEQUENCE.length; step++) {
            const rows = renderSprite({ species, eye, hat }, mood, step)
            if (rows.length !== height || rows.some(row => Array.from(row).length !== 12)) {
              bad.push([species, hat, eye, mood, step].join(' '))
            }
          }
        }
      }
    }
  }
  expect(bad).toEqual([])
})
