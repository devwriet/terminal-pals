import type { PetLine } from '../types'
import type { Species } from './buddy'
import { KO_BIG_DIFF, KO_LINES } from './ko-lines'
import type { Language } from './text'

export const AI_COOLDOWN = 5 * 60 * 1000

const LINES = {
  duck: [
    ['Right between the feathers.', 'A little ripple of joy.'],
    ['Quack, present and afloat.', 'Did someone call the duck on duty?'],
    ['Even ponds get choppy.', 'Shake it off. I have spare down.'],
    ['That deserves a lap around the pond.', 'One happy quack for you.'],
  ],
  goose: [
    ['Fine. One feather ruffle.', 'The beak has called a truce.'],
    ['Honk. At your service, briefly.', 'The goose has the floor.'],
    ['I can honk at it for moral support.', 'The pond is still open.'],
    ['I hereby relinquish this patch of grass.', 'A victory honk, at indoor volume.'],
  ],
  blob: [
    ['I shall squish affectionately.', 'That made my edges go wobbly.'],
    ['Present, more or less round.', 'Ooze at your service.'],
    ['We can sit with this for a bit.', 'Getting unstuck takes a little wiggle.'],
    ['A nice soft landing.', 'I am pleased in every direction.'],
  ],
  cat: [
    ['The chin, if you insist.', 'I might purr. Listen closely.'],
    ['One ear is listening.', 'You rang? I was about to nap.'],
    ['Even cats miss a landing.', 'The sunbeam is still available.'],
    ['A slow blink of approval.', 'That earns the good spot on the windowsill.'],
  ],
  dragon: [
    ['My scales are warm today.', 'Careful around the little horns.'],
    ['The lair door is open.', 'You have my undivided smolder.'],
    ['Let the smoke settle.', 'One scorched corner is survivable.'],
    ['A little treasure for your hoard.', 'That deserves a ceremonial puff.'],
  ],
  octopus: [
    ['Arm three would like another.', 'Eight arms, all in favor.'],
    ['All my suckers are listening.', 'One wave from each arm.'],
    ['A tangle is familiar territory.', 'Let it settle like ink in water.'],
    ['Eight small rounds of applause.', 'I hereby release the celebratory bubbles.'],
  ],
  owl: [
    ['The ear tufts approve.', 'A very quiet hoot for that.'],
    ['My perch is listening.', 'Hoo called down there?'],
    ['It is hard to see at first light.', 'A pause can bring things into focus.'],
    ['A wise use of daylight.', 'The branch is a little lighter now.'],
  ],
  penguin: [
    ['The tuxedo can take a pat.', 'A formal bow of the beak.'],
    ['Reporting from the ice.', 'A flipper is raised in greeting.'],
    ['Slippery ice gets everyone.', 'Take a moment to find your footing.'],
    ['A tidy finish. Mind if I waddle?', 'One flipper up for you.'],
  ],
  turtle: [
    ['The shell likes the company.', 'I will stick my head out for that.'],
    ['I heard you from under the shell.', 'The basking rock has room.'],
    ['A slow day still has room to move.', 'I am happy to wait here with you.'],
    ['That is a fine place to bask.', 'One more stone behind us.'],
  ],
  snail: [
    ['A pat on the portable house.', 'My feelers are doing a little dance.'],
    ['I am en route, in snail time.', 'My feelers are pointed your way.'],
    ['We can stop at this leaf.', 'A detour still leaves a trail.'],
    ['That was worth crossing the leaf for.', 'Time to park the shell.'],
  ],
  ghost: [
    ['Technically that passed through. I liked it.', 'A warm spot in a cold haunt.'],
    ['Present in the usual spectral sense.', 'A little boo from the rafters.'],
    ['A chill passes eventually.', 'I will haunt the waiting room with you.'],
    ['A proper little cause for cheer.', 'The rafters are in good spirits.'],
  ],
  axolotl: [
    ['My gills just fluttered.', 'A gentle pat for a gentle fish-faced friend.'],
    ['All six gill fronds at attention.', 'Hello from my favorite bit of sand.'],
    ['Rough water passes.', 'We can rest in the reeds for a moment.'],
    ['I nominate a little swim of celebration.', 'The whole tank feels brighter.'],
  ],
  capybara: [
    ['Pull up a warm rock.', 'That is exactly my speed.'],
    ['I am floating right here.', 'Room in the hot spring if you need it.'],
    ['Let the water go still for a bit.', 'I am staying on this rock with you.'],
    ['That calls for a longer soak.', 'A quiet nod from the warm side.'],
  ],
  cactus: [
    ['Soft spot located. Very impressive.', 'Even a cactus appreciates a careful pat.'],
    ['Present, a little prickly.', 'Greetings from the sunny side of the sill.'],
    ['Even roots hit rocks sometimes.', 'Dry spells end. Take a sip.'],
    ['I could almost flower over that.', 'Desert standards say that went splendidly.'],
  ],
  robot: [
    ['Affection sensor reads pleasantly warm.', 'A small whirr of appreciation.'],
    ['Antenna up. Go ahead.', 'I am in listening mode.'],
    ['A fault need only be a fault.', 'I can wait while you catch your breath.'],
    ['Status light set to cheerful.', 'Celebration protocol is a tiny beep.'],
  ],
  rabbit: [
    ['Two ears, one happy twitch.', 'Right at the base of the ears, please.'],
    ['Both ears are yours.', 'One hop away. Well, two.'],
    ['Wrong burrows happen.', 'A breather under the clover sounds good.'],
    ['That merits a little midair kick.', 'A lap of the burrow for you.'],
  ],
  mushroom: [
    ['Careful of the cap. Actually, that is lovely.', 'The patch feels a little warmer.'],
    ['Word travels fast underground.', 'Hello from the shady end of the log.'],
    ['Damp patches grow good things too.', 'We can wait out the drizzle here.'],
    ['A fine day to put up a cap.', 'The forest floor approves quietly.'],
  ],
  chonk: [
    ['Good. I can stay exactly here.', 'A purr from the middle of the cushion.'],
    ['I heard you. My paw moved.', 'I am available from the cushion.'],
    ['Sit a spell if you like.', 'That sounds like a moment for something soft.'],
    ['That went well. The cushion agrees.', 'A dignified celebratory stretch.'],
  ],
} satisfies Record<Species, string[][]>

const BIG_DIFF = [
  'That was a lot of moving pieces.',
  'Quite a stack of changed lines.',
  'A big edit. I am here for the breather.',
  'The page looks different from this little corner.',
]

const LINE_KINDS = ['petted', 'called', 'failed', 'done'] as const

export function pickLine(
  species: Species,
  kind: typeof LINE_KINDS[number] | 'big diff',
  previous: string | undefined,
  roll: number,
  language: Language = 'en',
) {
  const lines = kind === 'big diff'
    ? (language === 'ko' ? KO_BIG_DIFF[species] : BIG_DIFF)
    : (language === 'ko' ? KO_LINES : LINES)[species][LINE_KINDS.indexOf(kind)]!
  const choices = lines.filter(line => line !== previous)
  return choices[Math.floor(roll * choices.length)] ?? lines[0]!
}

// The pet's own fixed lines, shown to the model so live replies sound like the same pet.
export function voiceSamples(species: Species, language: Language) {
  return (language === 'ko' ? KO_LINES : LINES)[species].flat()
}

export function stripEscapes(text: string) {
  return text
    .replace(/(?:\x1b\]|\x9d)[^\x07\x1b\x9c]*(?:\x07|\x1b\\|\x9c|$)/g, '')
    .replace(/(?:\x1b[P^_X]|[\x90\x98\x9e\x9f])[^\x1b\x9c]*(?:\x1b\\|\x9c|$)/g, '')
    .replace(/(?:\x1b\[|\x9b)[0-?]*[ -/]*[@-~]|\x1b[ -/]*[0-~]/g, '')
}

// Haiku still slips in a *tilts head* now and then. Drop those, but keep the word in a *honk* or in **bold**.
function dropActions(text: string) {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^\s*]+)\*/g, '$1')
    .replace(/\*[^\s*][^*]*[^\s*]\*\s*/g, '')
}

export function cleanLine(text: string, limit = 100) {
  for (const row of dropActions(stripEscapes(text)).split(/\r\n|[\n\r\u0085\u2028\u2029]/)) {
    const line = row.replace(/\p{Cc}/gu, '').trim()
    if (line) return Array.from(line).slice(0, limit).join('')
  }
  return ''
}

const WIDE = /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]|\p{Extended_Pictographic}/u

// Joined emoji and stacked accents are one character on screen.
function characters(text: string) {
  return Array.from(new Intl.Segmenter().segment(text), part => part.segment)
}

export function textWidth(text: string) {
  return characters(text).reduce((sum, char) => sum + (WIDE.test(char) ? 2 : 1), 0)
}

export function wrapLines(text: string, columns: number) {
  const rows = ['']
  for (const word of text.split(/\s+/)) {
    const last = rows.at(-1)!
    if (textWidth(last + ' ' + word) <= columns) {
      rows[rows.length - 1] = last ? last + ' ' + word : word
      continue
    }
    if (last) rows.push('')
    for (const char of characters(word)) {
      if (textWidth(rows.at(-1)! + char) > columns) rows.push('')
      rows[rows.length - 1] += char
    }
  }
  return rows
}

// Long replies stay up longer, so every page can be read.
export function bubbleTime(line: PetLine) {
  return line.source === 'talk' ? Math.max(20_000, textWidth(line.text) * 100) : 10_000
}

export function validName(value: unknown) {
  if (typeof value !== 'string') return undefined
  const name = stripEscapes(value).replace(/[\p{Cc}\u2028\u2029]/gu, '').trim()
  return name && Array.from(name).length <= 20 ? name : undefined
}

export function nextModelAt(lastRequest: unknown) {
  return typeof lastRequest === 'number' && Number.isSafeInteger(lastRequest) && lastRequest >= 0
    ? lastRequest + AI_COOLDOWN
    : 0
}

export function shouldAskModel(ai: boolean, muted: boolean, now: number, lastRequest: unknown) {
  return ai && !muted && now >= nextModelAt(lastRequest)
}
