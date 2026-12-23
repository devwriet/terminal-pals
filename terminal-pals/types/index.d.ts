export type Mood = 'idle' | 'working' | 'happy' | 'worried' | 'talking' | 'petted' | 'special'

export type PetLine = {
  source: 'canned' | 'ai' | 'talk'
  text: string
}

export type PetState = {
  isWorking: boolean
  failed: boolean
  reaction: { mood: Exclude<Mood, 'special'>; until: number; startStep?: number }
    | { mood: 'special'; startStep: number; automatic?: true } | null
  line: PetLine | null
  bubbleUntil: number
  log: PetLine[]
  lastFailedAt: number | null
  requests: number
  step: number
  answer?: string
  specialAt?: number | null
  burst?: { id: number; pets: number; until: number }
}

declare module 'claude-code' {
  interface PluginState {
    'terminal-pals': { pet: PetState }
  }
}
