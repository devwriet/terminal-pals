import type { EngineInterface } from 'claude-code'
import type { Species } from './buddy'
import { stripEscapes } from './pet'

type Memory = {
  met: number
  pets: number
  facts: string[]
  exchanges: { message: string; reply: string }[]
  cleared?: number
}

export function memoryFrom(value: unknown): Memory | undefined {
  if (!value || typeof value !== 'object') return
  const { met, pets, facts, exchanges, cleared } = value as Partial<Memory>
  if (typeof met !== 'number' || !Number.isSafeInteger(met) || met < 0
    || typeof pets !== 'number' || !Number.isSafeInteger(pets) || pets < 0
    || !Array.isArray(facts) || facts.length > 12
    || !facts.every(fact => typeof fact === 'string' && fact.length > 0 && Array.from(fact).length <= 120)
    || !Array.isArray(exchanges) || exchanges.length > 6
    || !exchanges.every(exchange => exchange && typeof exchange.message === 'string' && typeof exchange.reply === 'string')) return
  return { met, pets, facts, exchanges, ...(typeof cleared === 'number' && { cleared }) }
}

export async function updateMemory(
  $: EngineInterface,
  species: Species,
  change?: (memory: Memory) => Memory,
) {
  const key = 'memory:' + species
  for (let attempt = 0; attempt < 3; attempt++) {
    const { value, version } = await $.store.get(key, { isVersioned: true })
    const saved = memoryFrom(value)
    const memory = saved ?? { met: await $.clock.now(), pets: 0, facts: [], exchanges: [] }
    const next = change ? change(memory) : memory
    if (next === saved || (await $.store.set(key, next, { ifVersion: version })).isSet) return next
  }
  throw new Error('Pet memory changed during all three write attempts.')
}

export function daysKnown(met: number, now: number) {
  return Math.max(0, Math.floor((now - met) / 86_400_000))
}

export function cleanMemoryText(text: string, limit: number) {
  return Array.from(stripEscapes(text).replace(/[\p{Cc}\u2028\u2029]/gu, ' ').trim()).slice(0, limit).join('')
}
