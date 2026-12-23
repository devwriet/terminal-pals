import type { PetLine } from '../types'
import { EYES, HATS, RARITIES, RARITY_STARS, SPECIES, STAT_NAMES } from './buddy'
import type { Buddy, Rarity, Species, StatName } from './buddy'

const koSpecies: Record<Species, string> = {
  duck: '오리',
  goose: '거위',
  blob: '슬라임',
  cat: '고양이',
  dragon: '용',
  octopus: '문어',
  owl: '부엉이',
  penguin: '펭귄',
  turtle: '거북이',
  snail: '달팽이',
  ghost: '유령',
  axolotl: '우파루파',
  capybara: '카피바라',
  cactus: '선인장',
  robot: '로봇',
  rabbit: '토끼',
  mushroom: '버섯',
  chonk: '뚱냥이',
}

const koRarities: Record<Rarity, string> = {
  common: '일반', uncommon: '고급', rare: '희귀', epic: '영웅', legendary: '전설',
}

const koStats: Record<StatName, string> = {
  DEBUGGING: '디버깅', PATIENCE: '인내심', CHAOS: '혼돈', WISDOM: '지혜', SNARK: '까칠함',
}

const koSources: Record<PetLine['source'], string> = { canned: '기본', ai: 'AI', talk: '대화' }

const en = {
  usage: [
    '/pet | /pet status | /pet pet | /pet trick | /pet log | /pet help',
    '/pet name <name> | /pet personality <text> | /pet mute | /pet unmute | /pet ai on|off',
    '/pet choose <species> [rarity] [eye] [hat] [shiny] | /pet roll | /pet original [npm]',
    '/pet <message> or /pet say <message>',
    '/pet memory | /pet forget <number> | /pet forget all | /pet speed <2-10>',
    'Memory is stored on this computer as plain text. Each message makes one Haiku call using your Claude account.',
    'It sends the pet’s name, personality and stats, your message, its facts and last 6 exchanges, days known, times petted, and the last 600 characters of Claude’s answer.',
    'Optional AI comments send the pet’s details, its facts and the answer excerpt. Known secrets are masked in the excerpt.',
  ].join('\n'),
  configError: 'Claude’s config (.claude.json) is unreadable or malformed. Use /pet choose <species> to pick a pet.',
  choiceHelp: [
    'Use /pet choose <species> [rarity] [eye] [hat] [shiny].',
    'Species: ' + SPECIES.join(', '),
    'Rarities: ' + RARITIES.join(', '),
    'Eyes: ' + EYES.join(', '),
    'Hats: ' + HATS.join(', ') + ' (common pets use none)',
    'Shiny: add shiny to enable it.',
  ].join('\n'),
  description: 'Check in on your desk pet',
  defaultName: (species?: Species) => species ? species.charAt(0).toUpperCase() + species.slice(1) : 'Pet',
  card: (name: string, buddy: Buddy) => [
    name + ' | ' + buddy.species + ' | ' + buddy.rarity + ' ' + RARITY_STARS[buddy.rarity]
      + ' | Shiny: ' + (buddy.shiny ? 'yes' : 'no'),
    STAT_NAMES.map(stat => stat + ' ' + buddy.stats[stat]).join(' | '),
  ],
  restored: (name: string, buddy: Buddy) => 'Restored ' + name + ' (' + buddy.species + ', ' + buddy.rarity + ').',
  previous: (look: string, shiny: boolean) => 'Previous pet: /pet choose ' + look + (shiny ? ' shiny' : ''),
  chosen: (name: string, buddy: Buddy) => 'Chose ' + name + ' (' + buddy.species + ', ' + buddy.rarity + ').',
  status: (name: string, muted: boolean, ai: boolean, requests: number, wait: number) => {
    const nextLine = !ai ? 'AI is off.' : muted ? 'Pet is muted.' : wait > 0
      ? 'After ' + wait + 's, on a completed turn.'
      : 'On the next completed turn.'
    return name + ' | ' + (muted ? 'Muted' : 'Unmuted') + ' | AI ' + (ai ? 'on' : 'off')
      + ' | AI requests this session: ' + requests + '\nNext AI line: ' + nextLine
  },
  nameHelp: 'A pet name must have 1 to 20 characters.',
  renamed: (name: string) => 'Pet renamed to ' + name + '.',
  personalityHelp: 'Use /pet personality <text> with up to 300 characters.',
  personalityUpdated: (name: string) => 'Updated ' + name + '’s personality.',
  muted: (name: string, muted: boolean) => name + (muted ? ' is muted.' : ' is unmuted.'),
  petted: (name: string) => 'You pet ' + name + '.',
  speedHelp: 'Use /pet speed <2-10>: the most seconds a page of a long reply stays up. The default is 5.',
  speedSet: (seconds: number) => 'Pages of a long reply now stay up for at most ' + seconds + ' seconds.',
  memory: (days: number, pets: number) =>
    'Known for ' + days + (days === 1 ? ' day' : ' days') + ' | Petted ' + pets + (pets === 1 ? ' time' : ' times'),
  noFacts: 'No facts remembered.',
  forgetHelp: 'Use /pet forget <number> or /pet forget all.',
  forgotAll: 'Forgot all facts and exchanges.',
  noFact: 'No fact with that number. Use /pet memory to see the list.',
  forgotFact: (number: number) => 'Forgot fact ' + number + '.',
  ai: (enabled: boolean): string => enabled
    ? 'AI is on. Haiku uses your own Claude account at most once every 5 minutes and receives the last 600 characters of Claude\'s answer plus the facts in /pet memory.'
    : 'AI is off.',
  logLine: (line: PetLine) => '[' + line.source + '] ' + line.text,
  noLog: 'No pet lines this session.',
  sayHelp: 'Use /pet say <message>.',
  thinking: (name: string) => name + ' is still thinking.',
  noAnswer: (name: string) => name + ' did not answer. Try again.',
  reply: (name: string, reply: string, learned: string) =>
    name + ': ' + reply + (learned ? '\n(remembered: ' + learned + ')' : ''),
  commandError: 'The pet command could not finish.',
}

const ko = {
  usage: [
    '/pet | /pet status | /pet pet | /pet trick | /pet log | /pet help',
    '/pet name <name> | /pet personality <text> | /pet mute | /pet unmute | /pet ai on|off',
    '/pet choose <species> [rarity] [eye] [hat] [shiny] | /pet roll | /pet original [npm]',
    '/pet <message> 또는 /pet say <message>',
    '/pet memory | /pet forget <number> | /pet forget all | /pet speed <2-10>',
    '기억은 이 컴퓨터에 일반 텍스트로 저장해요. 말을 걸 때마다 내 Claude 계정으로 Haiku를 한 번 호출해요.',
    '펫의 이름, 성격과 능력치, 입력한 메시지, 기억한 내용과 최근 대화 6건, 함께한 일수, 쓰다듬은 횟수, Claude 답변의 마지막 600자를 보내요.',
    'AI 한마디를 켜면 펫 정보, 기억한 내용, 답변 일부를 보내요. 답변에서 감지한 민감한 정보는 가려요.',
  ].join('\n'),
  configError: 'Claude 설정 파일(.claude.json)을 읽을 수 없거나 형식이 잘못됐어요. /pet choose <species>로 펫을 골라요.',
  choiceHelp: [
    '이렇게 입력해요: /pet choose <species> [rarity] [eye] [hat] [shiny]',
    '종류: ' + SPECIES.join(', '),
    '등급: ' + RARITIES.join(', '),
    '눈: ' + EYES.join(', '),
    '모자: ' + HATS.join(', ') + ' (일반 등급은 none만 쓸 수 있어요)',
    '반짝임: shiny를 붙이면 켜져요.',
  ].join('\n'),
  description: '내 펫을 살펴봐요',
  defaultName: (species?: Species) => species ? koSpecies[species] : '펫',
  card: (name: string, buddy: Buddy) => [
    name + ' | ' + koSpecies[buddy.species] + ' | ' + koRarities[buddy.rarity] + ' ' + RARITY_STARS[buddy.rarity]
      + ' | 반짝임: ' + (buddy.shiny ? '있음' : '없음'),
    STAT_NAMES.map(stat => koStats[stat] + ' ' + buddy.stats[stat]).join(' | '),
  ],
  restored: (name: string, buddy: Buddy) => '원래 펫을 데려왔어요: ' + name + ' (' + koSpecies[buddy.species] + ', ' + koRarities[buddy.rarity] + ')',
  previous: (look: string, shiny: boolean) => '이전 펫: /pet choose ' + look + (shiny ? ' shiny' : ''),
  chosen: (name: string, buddy: Buddy) => '새 펫을 골랐어요: ' + name + ' (' + koSpecies[buddy.species] + ', ' + koRarities[buddy.rarity] + ')',
  status: (name: string, muted: boolean, ai: boolean, requests: number, wait: number) => {
    const nextLine = !ai ? 'AI가 꺼져 있어요.' : muted ? '펫을 숨긴 상태예요.' : wait > 0
      ? wait + '초가 지난 뒤 Claude 응답이 끝나면 말해요.'
      : '다음 Claude 응답이 끝나면 말해요.'
    return name + ' | ' + (muted ? '숨김' : '표시 중') + ' | AI ' + (ai ? '켜짐' : '꺼짐')
      + ' | 이번 세션의 AI 요청: ' + requests + '\n다음 AI 한마디: ' + nextLine
  },
  nameHelp: '펫 이름은 1~20자로 입력해요.',
  renamed: (name: string) => '이름을 바꿨어요: ' + name,
  personalityHelp: '/pet personality <text>로 성격을 300자까지 입력해요.',
  personalityUpdated: (name: string) => '성격을 바꿨어요: ' + name,
  muted: (name: string, muted: boolean) => (muted ? '펫을 숨겼어요: ' : '펫이 다시 보여요: ') + name,
  petted: (name: string) => '펫을 쓰다듬었어요: ' + name,
  speedHelp: '/pet speed <2-10>으로 긴 답변 한 페이지가 표시되는 최대 시간을 정해요. 기본값은 5초예요.',
  speedSet: (seconds: number) => '긴 답변은 한 페이지에 최대 ' + seconds + '초 동안 보여요.',
  memory: (days: number, pets: number) => '함께한 지 ' + days + '일 | 쓰다듬은 횟수 ' + pets + '번',
  noFacts: '아직 기억한 내용이 없어요.',
  forgetHelp: '이렇게 입력해요: /pet forget <number> 또는 /pet forget all',
  forgotAll: '기억과 대화 기록을 모두 지웠어요.',
  noFact: '그 번호의 기억이 없어요. /pet memory에서 목록을 볼 수 있어요.',
  forgotFact: (number: number) => number + '번 기억을 지웠어요.',
  ai: (enabled: boolean) => enabled
    ? 'AI 한마디를 켰어요. 내 Claude 계정으로 5분에 최대 한 번 Haiku를 호출해요. Claude 답변의 마지막 600자와 /pet memory에 있는 기억을 보내요.'
    : 'AI가 꺼져 있어요.',
  logLine: (line: PetLine) => '[' + koSources[line.source] + '] ' + line.text,
  noLog: '이번 세션에서 펫이 아직 아무 말도 안 했어요.',
  sayHelp: '/pet say <message>로 말을 걸어요.',
  thinking: (name: string) => name + ': 아직 생각 중이에요.',
  noAnswer: (name: string) => name + ': 답이 없어요. 다시 말을 걸어 봐요.',
  reply: (name: string, reply: string, learned: string) =>
    name + ': ' + reply + (learned ? '\n(기억했어요: ' + learned + ')' : ''),
  commandError: '펫 명령을 처리하지 못했어요.',
} satisfies typeof en

export const textByLanguage = { en, ko }
export type Language = keyof typeof textByLanguage
