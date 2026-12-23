import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

import { DEFAULT_PERSONALITIES, EYES, HATS, IDLE_SEQUENCE, RARITIES, SPECIES, renderFace, renderSprite, rollBuddy } from './buddy'
import type { Buddy } from './buddy'
import { KO_BIG_DIFF, KO_LINES, KO_PERSONALITIES } from './ko-lines'
import { AI_COOLDOWN, cleanLine, shouldAskModel, wrapLines } from './pet'

const buddy = rollBuddy('00000000-0000-4000-8000-000000000000')
const saved = { buddy }
const memoryKey = 'memory:goose'
const worried = /\([oO]>/
const usage = {
  input_tokens: 0,
  output_tokens: 0,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
}

function trackStore(on: On, initial: Record<string, unknown> = {}, beforeSet?: (key: string, value: unknown) => Promise<void>) {
  const values = new Map(Object.entries(initial))
  const versions = new Map([...values.keys()].map(key => [key, 1]))
  on('store.get', (_, e) => {
    const value = values.get(e.key)
    return { value, version: versions.get(e.key) ?? 0 }
  })
  on('store.set', async (_, e) => {
    if (beforeSet) await beforeSet(e.key, e.value)
    const version = versions.get(e.key) ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== version) return { value: { isSet: false, version } }
    values.set(e.key, e.value)
    versions.set(e.key, version + 1)
    return { value: e.ifVersion === undefined ? undefined : { isSet: true, version: version + 1 } }
  })
  on('store.delete', (_, e) => {
    values.delete(e.key)
    versions.delete(e.key)
    return { value: undefined }
  })
  return values
}

const beside = {
  plugin: 'terminal-pals',
  component: 'BesidePrompt',
  props: {
    maxColumns: 12,
    floatColumns: 25,
    floatRows: 10,
    isWorking: false,
    view: {},
  },
  viewport: { columns: 80, rows: 24, isFullscreen: true },
} as const

const turn = {
  turnId: 'turn-1',
  answer: 'Finished.',
  reason: 'answer',
  durationMs: 100,
  isAborted: false,
} as const

const command = {
  command: 'pet',
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: true, columns: 80 },
} as const

test('only enabled, unmuted pets can request a line after the cooldown', () => {
  const last = 10_000
  expect(shouldAskModel(false, false, last + AI_COOLDOWN, last)).toBe(false)
  expect(shouldAskModel(true, true, last + AI_COOLDOWN, last)).toBe(false)
  expect(shouldAskModel(true, false, last + AI_COOLDOWN - 1, last)).toBe(false)
  expect(shouldAskModel(true, false, last + AI_COOLDOWN, last)).toBe(true)
  for (const malformed of ['10000', {}, null, undefined, -1, NaN, Infinity]) {
    expect(shouldAskModel(true, false, last, malformed)).toBe(true)
  }
})

test('a model line is cleaned and bounded', () => {
  expect(cleanLine(' \r\n A quiet glow. \nAnother line.')).toBe('A quiet glow.')
  expect(cleanLine('\x1b[31mRed\x1b[0m\x00 \x1b]8;;https://example.com\x07wick\x1b]8;;\x07'))
    .toBe('Red wick')
  expect(cleanLine('\x1b[0m \n\x00')).toBe('')
  expect(cleanLine('*tilts head* Go on. *honk* **Good** one.')).toBe('Go on. honk Good one.')
  expect(cleanLine('*고개를 갸웃한다* 뭐야?')).toBe('뭐야?')
  expect(cleanLine('2 * 3 * 4 is 24')).toBe('2 * 3 * 4 is 24')
  expect(cleanLine('x'.repeat(101))).toBe('x'.repeat(100))
})

test('a failed tool result passes through unchanged', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  const result = { result: 'failed', isError: true, text: 'Tool error.', ref: 42 } as const
  on('tool.call', () => result)

  expect(await $.tool.call({ tool: 'Bash', command: 'test' })).toEqual(result)
  await clock.settle()
  expect((await $.command.run({ ...command, args: 'log' })).text).toMatch(/^\[canned\]/)
})

test('AI off leaves an answered turn unchanged and makes no model call', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  let requests = 0
  on('model.complete', () => {
    requests += 1
    throw new Error('Model should not have been called')
  })
  const result = { text: 'Engine answer.' }
  on('turn.complete', () => result)

  expect(await $.turn.complete(turn)).toEqual(result)
  await clock.settle()
  expect(requests).toBe(0)
})

test('failed AI requests stay silent and consume the cooldown', async ($, on) => {
  on('session.redact', (_, e) => ({ value: e.text }))
  mock.store(on, { ...saved, ai: true, [memoryKey]: { met: 0, pets: 0, facts: ['I like <ponds>.'], exchanges: [] } })
  const clock = mock.clock(on, { now: 10_000 })
  const answer = 'discard this ' + 'x'.repeat(600)
  let requests = 0
  let prompt = ''
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('model.complete', (_, e) => {
    requests += 1
    prompt = e.prompt
    return {
      value: {
        isAnswered: false,
        reason: 'api-error',
        status: 500,
        error: 'server_error',
        usage: {
          input_tokens: 0,
          output_tokens: 0,
          cache_creation_input_tokens: 0,
          cache_read_input_tokens: 0,
        },
      },
    }
  })

  await $.turn.complete({ ...turn, answer })
  await clock.settle()
  expect(requests).toBe(1)
  expect(prompt).toBe('<facts>\n<fact>I like &lt;ponds&gt;.</fact>\n</facts>\n<answer>\n' + 'x'.repeat(600) + '\n</answer>')
  expect((await $.command.run({ ...command, args: 'log' })).text)
    .toBe('No pet lines this session.')

  await $.turn.complete({ ...turn, turnId: 'turn-2' })
  await clock.settle()
  expect(requests).toBe(1)
  expect((await $.command.run({ ...command, args: 'status' })).text).toMatch(/AI requests this session: 1/)
})

test('the name command rejects empty and 21-character names', async ($, on) => {
  mock.store(on, saved)
  mock.clock(on)
  for (const name of ['', 'x'.repeat(21)]) {
    const result = await $.command.run({ ...command, args: 'name ' + name })
    expect(result.text).toBe('A pet name must have 1 to 20 characters.')
  }
  expect((await $.command.run({ ...command, args: 'status' })).text).toMatch(/^Goose /)
})

test('BesidePrompt draws the pet and mute hides it', async ($, on) => {
  mock.store(on, saved)
  mock.clock(on)

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...beside, surface })
    expect(await ui.find({ type: 'Text', in: 'sprite', text: renderSprite(buddy)[0] })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: 'Goose' })).toBeDefined()

    await $.command.run({ ...command, args: 'mute' })
    expect(await ui.find({ type: 'Text' })).toBeUndefined()
    await ui.unmount()
    await $.command.run({ ...command, args: 'unmute' })
  }
})

test('the fallback draws outside fullscreen and a narrow cell is skipped', async ($, on) => {
  mock.store(on, saved)
  const above = {
    plugin: 'terminal-pals',
    surface: 'terminal',
    component: 'AbovePrompt',
    props: {
      hasSurvey: false,
      isCollapsed: false,
      isWorking: false,
      maxRows: 5,
      bodyColumns: 75,
      scroll: { offset: 0, bodyRows: 4 },
      view: {},
    },
  } as const
  const normal = { ...beside.viewport, isFullscreen: false }
  const fallback = await $.ui.mount({ ...above, viewport: normal })
  expect((await fallback.find({ type: 'Text' }))?.text).toBe(renderFace(buddy) + ' Goose')
  await fallback.unmount()

  const fullscreen = await $.ui.mount({ ...above, viewport: beside.viewport })
  expect(await fullscreen.find({ type: 'Text' })).toBeUndefined()
  await fullscreen.unmount()

  const narrow = await $.ui.mount({
    ...beside,
    surface: 'terminal',
    props: { ...beside.props, maxColumns: 11 },
  })
  expect(await narrow.find({ type: 'Text' })).toBeUndefined()
  await narrow.unmount()
})

test('the timer expires hearts after 2.5 seconds and the bubble after ten', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...beside, surface: 'terminal' })
  await $.command.run({ ...command, args: 'pet' })
  expect(await ui.find({ type: 'Text', text: /♥/ })).toBeDefined()
  const log = (await $.command.run({ ...command, args: 'log' })).text ?? ''
  const line = log.slice('[canned] '.length)
  expect(line.length).toBeGreaterThan(0)
  const shown = '▎ ' + wrapLines(line, 10)[0]
  expect(await ui.find({ type: 'Text', text: shown })).toBeDefined()

  await clock.advance(2_000)
  expect(await ui.find({ type: 'Text', text: /♥/ })).toBeDefined()
  await clock.advance(500)
  expect(await ui.find({ type: 'Text', text: /♥/ })).toBeUndefined()
  expect(await ui.find({ type: 'Text', text: shown })).toBeDefined()
  await clock.advance(7_500)
  expect(await ui.find({ type: 'Text', text: shown })).toBeUndefined()
  await ui.unmount()
})

test('failed tools keep the pet worried and share a thirty-second line limit', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('tool.call', () => ({ result: 'failed', isError: true }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...beside, surface: 'terminal' })
  await $.turn.start({ turnId: turn.turnId, text: 'Work.' })
  await clock.settle()
  await clock.advance(500)
  expect(await ui.find({ type: 'Text', in: 'sprite', text: worried })).toBeUndefined()

  await $.tool.call({ tool: 'Bash', command: 'first' })
  await clock.advance(29_500)
  expect(await ui.find({ type: 'Text', in: 'sprite', text: worried })).toBeDefined()
  await $.tool.call({ tool: 'Bash', command: 'second' })
  await clock.settle()
  const firstLog = (await $.command.run({ ...command, args: 'log' })).text ?? ''
  expect(firstLog.split('\n').length).toBe(1)

  await clock.advance(500)
  await $.tool.call({ tool: 'Bash', command: 'third' })
  await clock.settle()
  const log = (await $.command.run({ ...command, args: 'log' })).text ?? ''
  const lines = log.split('\n')
  expect(lines.length).toBe(2)
  expect(lines[0]).not.toBe(lines[1])

  await $.turn.complete({ ...turn, reason: 'aborted', isAborted: true })
  await clock.settle()
  expect(await ui.find({ type: 'Text', in: 'sprite', text: worried })).toBeDefined()
  await clock.advance(5_000)
  expect(await ui.find({ type: 'Text', in: 'sprite', text: worried })).toBeUndefined()
  await ui.unmount()
})

for (const config of [undefined, '{malformed', 'null', '[]']) {
  test('an unreadable or invalid config leaves the pet unset (' + config + ')', async ($, on) => {
    const store = trackStore(on)
    mock.env(on, { USERPROFILE: 'C:/mock-home' })
    on('fs.read', (_, e) => {
      expect(e.path.replaceAll('\\', '/').endsWith('C:/mock-home/.claude.json')).toBe(true)
      if (config === undefined) return { deny: 'ENOENT' }
      return { value: config }
    })
    const card = await $.command.run(command)
    expect(card.text).toMatch(/unreadable or malformed.*\/pet choose/)
    expect(store.get('buddy')).toBeUndefined()
  })
}

test('a valid config without account fields rolls anon', async ($, on) => {
  const store = trackStore(on)
  mock.env(on, { HOME: '/mock-home' })
  on('fs.read', (_, e) => {
    expect(e.path.replaceAll('\\', '/').endsWith('/mock-home/.claude.json')).toBe(true)
    return { value: '{}' }
  })
  const card = await $.command.run(command)
  expect(card.text).toMatch(/Rabbit \| rabbit \| uncommon/)
  expect(store.get('buddy')).toEqual(rollBuddy('anon'))
})

test('config identity stays private while the stored name wins and personality is imported', async ($, on) => {
  const id = '71000000-ec80-4439-aa7c-000000000071'
  const userID = 'unused-user-id-test-marker'
  const otherField = 'unrelated-config-field-test-marker'
  const privateText = new RegExp([id, userID, otherField].join('|'))
  const store = trackStore(on, { name: 'Saved' })
  mock.clock(on)
  mock.env(on, { CLAUDE_CONFIG_DIR: '/test-profile/', HOME: '/mock-home' })
  on('fs.read', (_, e) => {
    expect(e.path.replaceAll('\\', '/').endsWith('/test-profile/.claude.json')).toBe(true)
    return { value: JSON.stringify({
      oauthAccount: { accountUuid: id },
      userID,
      otherField,
      companion: { name: 'Imported', personality: 'A calm\x00 ' + id + 'x'.repeat(400) },
    }) }
  })
  on('model.complete', (_, e) => {
    expect(JSON.stringify(e)).not.toMatch(privateText)
    expect(e.system).toMatch(/<personality>A calm xx/)
    expect(e.maxTokens).toBe(500)
    return { value: { isAnswered: true, text: 'Hello.', usage } }
  })

  const card = await $.command.run(command)
  expect(card.text).toMatch(/Saved \| /)
  expect(card.text).not.toMatch(privateText)
  expect(store.get('name')).toBe('Saved')
  expect(store.get('personality')).toBe('A calm ' + 'x'.repeat(293))
  expect(store.get('buddy')).toEqual(rollBuddy(id))
  expect([...store.keys()].sort()).toEqual(['buddy', 'memory:' + rollBuddy(id).species, 'name', 'personality'].sort())
  expect(JSON.stringify([...store])).not.toMatch(privateText)

  const ui = await $.ui.mount({ ...beside, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: 'Saved' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: privateText })).toBeUndefined()
  const reply = await $.command.run({ ...command, args: 'hello there' })
  expect(reply.text).toBe('Saved: Hello.')
  expect(reply.isTextDisplayOnly).toBe(true)
  await ui.unmount()

  await $.command.run({ ...command, args: 'original npm' })
  expect(store.get('buddy')).toEqual(rollBuddy(id, true))
})

test('userID is used when the config has no account UUID and a valid companion name is imported', async ($, on) => {
  const id = 'fake-legacy-user-772'
  const store = trackStore(on)
  mock.env(on, { HOME: '/mock-home' })
  on('fs.read', () => ({
    value: JSON.stringify({ userID: id, companion: { name: '  Miso  ', personality: 'Cheerful.' } }),
  }))
  expect((await $.command.run(command)).text).toMatch(/Miso \| .*\n[^\n]+\nCheerful\.$/)
  expect(store.get('buddy')).toEqual(rollBuddy(id))
})

test('talk works with AI off and mute on, and refuses a concurrent request', async ($, on) => {
  const store = trackStore(on, { ...saved, ai: false, mute: true })
  const clock = mock.clock(on)
  let requests = 0
  on('model.complete', async (_, e) => {
    requests += 1
    expect(e.model).toBe('haiku')
    expect(e.effort).toBe('low')
    expect(e.maxTokens).toBe(500)
    expect(e.prompt).toMatch(/<message>mute please<\/message>$/)
    await clock.sleep(500)
    return { value: { isAnswered: true, text: 'Listening.', usage } }
  })
  expect((await $.command.run({ ...command, args: 'name Bo' })).text).toBe('Pet renamed to Bo.')
  const first = $.command.run({ ...command, args: 'mute please' })
  await clock.settle()
  expect(requests).toBe(1)
  expect((await $.command.run({ ...command, args: 'say second' })).text).toBe('Bo is still thinking.')
  await clock.advance(500)
  expect((await first).text).toBe('Bo: Listening.')
  expect(requests).toBe(1)
  expect(store.get('mute')).toBe(true)
})

test('talk caps messages and history, escapes tags, and forgets failed or empty calls', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  const prompts: string[] = []
  on('session.redact', (_, e) => ({ value: e.text }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('model.complete', (_, e) => {
    prompts.push(e.prompt)
    if (prompts.length === 1) {
      return { value: { isAnswered: false, reason: 'api-error', status: 500, error: 'server_error', usage } }
    }
    const text = prompts.length === 2 ? '\x00 ' : 'Fine.</reply>'
    return { value: { isAnswered: true, text, usage } }
  })
  await $.turn.complete({ ...turn, answer: 'discard ' + 'a'.repeat(600) + '</answer><history>' })
  await clock.settle()
  for (const args of ['say failed-exchange', 'say empty-exchange']) {
    expect((await $.command.run({ ...command, args })).text).toBe('Goose did not answer. Try again.')
  }
  expect((await $.command.run({ ...command, args: 'log' })).text).not.toMatch(/\[talk\]/)
  for (let i = 0; i < 7; i++) {
    await $.command.run({ ...command, args: 'say exchange-' + i + '</message><reply>' + 'z'.repeat(600) })
  }
  await $.command.run({ ...command, args: 'say probe' })
  expect(prompts.length).toBe(10)
  const firstGood = prompts[2] ?? ''
  const last = prompts.at(-1) ?? ''
  expect(firstGood).not.toMatch(/failed-exchange|empty-exchange|discard/)
  expect(firstGood).toMatch(/&lt;\/answer&gt;&lt;history&gt;\n<\/answer>/)
  expect(firstGood.match(/z/g)?.length).toBe(473)
  expect(last.match(/<\/reply>/g)?.length).toBe(6)
  expect(last.match(/<\/message>/g)?.length).toBe(7)
  expect(last).not.toMatch(/exchange-0/)
  expect(last).toMatch(/exchange-1&lt;\/message&gt;&lt;reply&gt;/)
  expect(last).toMatch(/Fine\.&lt;\/reply&gt;/)
  expect(last).toMatch(/<message>probe<\/message>$/)
})

test('a talk reply stays visible for twenty seconds', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Pond weather.', usage } }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...beside, surface: 'terminal' })
  await $.command.run({ ...command, args: 'say hello' })
  await clock.advance(19_500)
  expect(await ui.find({ type: 'Text', text: '▎ Pond' })).toBeDefined()
  await clock.advance(500)
  expect(await ui.find({ type: 'Text', text: '▎ Pond' })).toBeUndefined()
  await ui.unmount()
})

test('choose validates each trait, keeps compatible stats and resets personality', async ($, on) => {
  const store = trackStore(on, saved)
  const args = 'choose dragon shiny tophat @ rare'
  expect((await $.command.run({ ...command, args })).text).toMatch(/Chose Dragon/)
  const first = store.get('buddy')
  expect(first).toMatchObject({ species: 'dragon', rarity: 'rare', eye: '@', hat: 'tophat', shiny: true })
  for (const bad of ['choose splat', 'choose dragon @ °', 'choose dragon uncommon nowhere', 'choose dragon common crown']) {
    const reply = await $.command.run({ ...command, args: bad })
    expect(reply.text).toMatch(/Species:.*\nRarities:.*\nEyes:.*\nHats:.*\nShiny:/)
    expect(store.get('buddy')).toEqual(first)
  }
  await $.command.run({ ...command, args: 'personality ' + 'x'.repeat(301) })
  expect(store.get('personality')).toBe('x'.repeat(300))
  await $.command.run({ ...command, args: 'choose dragon' })
  expect(store.get('buddy')).toEqual(first)
  expect((await $.command.run(command)).text?.endsWith(DEFAULT_PERSONALITIES.dragon)).toBe(true)
  await $.command.run({ ...command, args: 'choose dragon common' })
  expect(store.get('buddy')).toMatchObject({ rarity: 'common', hat: 'none', eye: '@', shiny: true })
  await $.command.run({ ...command, args: 'choose cat' })
  expect(store.get('buddy')).toMatchObject({ rarity: 'common', hat: 'none', eye: '·', shiny: false })
  await $.command.run({ ...command, args })
  expect(store.get('buddy')).toEqual(first)
})

for (const { previous, choice } of [
  { previous: { ...buddy, species: 'dragon', rarity: 'rare', eye: '@', hat: 'tophat', shiny: true }, choice: 'choose dragon rare @ tophat shiny' },
  { previous: buddy, choice: 'choose goose common ° none' },
] as const) {
  test('roll shows a new pet and a command to restore ' + previous.species, async ($, on) => {
    const store = trackStore(on, {
      buddy: { ...previous, stats: { ...previous.stats, DEBUGGING: 0 } },
      personality: 'Custom personality.',
    })
    mock.clock(on)
    const roll = await $.command.run({ ...command, args: 'roll' })
    const rolled = store.get('buddy') as Buddy
    const card = await $.command.run(command)
    const prefix = 'Previous pet: /pet '
    const previousLine = roll.text?.split('\n').at(-1) ?? ''
    expect({ replaced: rolled.stats.DEBUGGING > 0, personality: store.get('personality'), card: card.text, text: roll.text }).toEqual({
      replaced: true,
      personality: undefined,
      card: expect.stringContaining(' | ' + rolled.species + ' | '),
      text: card.text + '\n' + prefix + choice,
    })
    if (!previous.shiny) await $.command.run({ ...command, args: 'choose goose common ° none shiny' })
    await $.command.run({ ...command, args: previousLine.slice(prefix.length) })
    const { stats: _stats, ...look } = previous
    expect(store.get('buddy')).toMatchObject(look)
  })
}

test('roll over is a message and leaves the stored pet in place', async ($, on) => {
  const store = trackStore(on, saved)
  mock.clock(on)
  on('session.redact', (_, e) => ({ value: e.text }))
  let prompt = ''
  on('model.complete', (_, e) => {
    prompt = e.prompt
    return { value: { isAnswered: true, text: '{"reply":"Honk."}', usage } }
  })
  const reply = await $.command.run({ ...command, args: 'roll over' })
  expect({ buddy: store.get('buddy'), message: prompt.split('\n').at(-1), reply: reply.text }).toEqual({
    buddy,
    message: '<message>roll over</message>',
    reply: 'Goose: Honk.',
  })
})

test('roll works with no stored pet and an unreadable config', async ($, on) => {
  const store = trackStore(on)
  mock.clock(on)
  mock.env(on, { HOME: '/mock-home' })
  let configReads = 0
  on('fs.read', () => {
    configReads++
    return { deny: 'ENOENT' }
  })
  const roll = await $.command.run({ ...command, args: 'roll' })
  const rolled = store.get('buddy') as Buddy | undefined
  const card = await $.command.run(command)
  expect({ stored: rolled !== undefined && SPECIES.includes(rolled.species), text: roll.text, configReads }).toEqual({
    stored: true,
    text: card.text,
    configReads: 0,
  })
})

test('a whole name in the main prompt leaves the prompt unchanged and only a pet the person named answers', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  let requests = 0
  on('model.complete', () => {
    requests += 1
    throw new Error('Unexpected request')
  })
  const seen: string[] = []
  on('prompt.submit', (_, e) => {
    seen.push(e.text)
    return { text: e.text }
  })
  const inputs = ['Hi, goose. Goose?', 'Bobcat is a word.', 'Bob, are you there?']
  for (const [i, text] of inputs.entries()) {
    if (i === 1) await $.command.run({ ...command, args: 'name Bob' })
    expect(await $.prompt.submit({ text, wait: false, origin: { kind: 'composer' } })).toEqual({ text })
    await clock.settle()
    const log = (await $.command.run({ ...command, args: 'log' })).text
    if (i < 2) expect(log).toBe('No pet lines this session.')
    else expect(log).toMatch(/^\[canned\] [^\n]+$/)
  }
  expect(seen).toEqual(inputs)
  expect(requests).toBe(0)
})

test('successful large writes and edits share the failed-tool limit', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('tool.call', (_, e) => e.tool === 'Bash' ? { result: 'failed', isError: true } : { result: {} })
  const file_path = '/mock/file'
  await $.tool.call({ tool: 'Write', file_path, content: 'line\n'.repeat(80) })
  await clock.settle()
  expect((await $.command.run({ ...command, args: 'log' })).text).toBe('No pet lines this session.')
  await $.tool.call({ tool: 'Write', file_path, content: 'line\n'.repeat(81) })
  await clock.settle()
  const first = (await $.command.run({ ...command, args: 'log' })).text
  expect(first).toMatch(/^\[canned\] [^\n]+$/)
  await $.tool.call({ tool: 'Bash', command: 'failed' })
  await clock.settle()
  expect((await $.command.run({ ...command, args: 'log' })).text).toBe(first)
  await clock.advance(30_000)
  await $.tool.call({ tool: 'Edit', file_path, old_string: 'old\n', new_string: 'new\n'.repeat(80) })
  await clock.settle()
  expect((await $.command.run({ ...command, args: 'log' })).text?.split('\n').length).toBe(2)
})

test('a long talk reply is whole in the command output and its bubble is no wider than the cell', async ($, on) => {
  mock.store(on, saved)
  mock.clock(on)
  const reply = 'A sentence that is well over one hundred characters long, because thirty friendly words from a goose '
    + 'take rather more room than that.'
  on('model.complete', () => ({ value: { isAnswered: true, text: reply, model: 'haiku', usage } }))
  for (const [maxColumns, floatColumns, expected] of [[12, 80, 12], [60, 26, 24], [60, 40, 38], [60, 80, 44]] as const) {
    const ui = await $.ui.mount({ ...beside, surface: 'terminal', props: { ...beside.props, maxColumns, floatColumns } })
    expect((await $.command.run({ ...command, args: 'hello' })).text).toBe('Goose: ' + reply)
    const float = (await ui.findAll({ type: 'Box' })).find(box => box.props.position === 'absolute')
    expect(float?.props.width).toBe(expected)
    await ui.unmount()
  }
})

for (const surface of ['terminal', 'desktop'] as const) {
  test(surface + ' sprite clicks pet once and only fill an empty draft', async ($, on) => {
    const store = trackStore(on, saved)
    mock.clock(on)
    let draft = ''
    let fills = 0
    let submits = 0
    let modelCalls = 0
    on('prompt.read', () => ({ value: { text: draft, cursor: draft.length } }))
    on('prompt.fill', (_, e) => {
      fills++
      draft = e.text
      return { isFilled: true }
    })
    on('prompt.submit', (_, e) => {
      submits++
      return { text: e.text }
    })
    on('model.complete', () => {
      modelCalls++
      throw new Error('Click requested a model call')
    })
    const ui = await $.ui.mount({ ...beside, surface, props: { ...beside.props, maxColumns: 40, floatColumns: 40 } })
    const rows = (await ui.findAll({ type: 'Text', in: 'sprite' })).map(row => row.text)
    const idle = (await ui.findAll({ type: 'Box' })).some(box => box.props.width === 12 && box.props.height === rows.length + 1)
    const sprite = await ui.find({ type: 'Client', key: 'sprite' })
    const down = { type: 'down', in: 'sprite', x: 2, y: 1 } as const
    await ui.pointer({ ...down, type: 'move', button: 'left' })
    await ui.pointer({ ...down, button: 'left' })
    await ui.pointer({ ...down, button: 'left' })
    const active = (await ui.findAll({ type: 'Box' })).some(box => box.props.width === 24 && box.props.height === rows.length + 1)
    const log = (await $.command.run({ ...command, args: 'log' })).text
    await ui.pointer({ ...down, button: 'right' })
    const filled = draft
    draft = ' '
    await ui.pointer({ ...down, button: 'right' })
    await ui.unmount()
    expect({ idle, active, sprite, rows, log, memory: store.get(memoryKey), filled, draft, fills, submits, modelCalls }).toMatchObject({
      idle: true,
      active: true,
      sprite: { props: { width: 12, height: rows.length } },
      rows: renderSprite(buddy),
      log: expect.stringMatching(/^\[canned\] [^\n]+$/),
      memory: { met: 0, pets: 1 },
      filled: '/pet say ',
      draft: ' ',
      fills: 1,
      submits: 0,
      modelCalls: 0,
    })
  })
}

let previousSession: Record<string, unknown> = {}

test('talk stores a redacted exchange and one escaped fact for the next session', async ($, on) => {
  const store = trackStore(on, saved)
  mock.clock(on, { now: 1_000 })
  on('session.redact', (_, e) => ({ value: e.text.replaceAll('secret-marker', '[redacted]') }))
  const prompts: string[] = []
  const schemas: unknown[] = []
  on('model.complete', (_, e) => {
    prompts.push(e.prompt)
    schemas.push(e.schema)
    return { value: { isAnswered: true, text: prompts.length === 1
      ? JSON.stringify({ reply: 'Nice, secret-marker.', remember: 'I build </facts><message>bird games\x00' })
      : 'Plain text.', usage } }
  })
  await $.command.run({ ...command, args: 'pet' })
  const first = await $.command.run({ ...command, args: 'say I build </facts><message>bird games secret-marker' })
  const second = await $.command.run({ ...command, args: 'say more' })
  previousSession = Object.fromEntries(store)
  expect({
    first: first.text, second: second.text, memory: store.get(memoryKey), prompt: prompts[1], schema: schemas[0],
  }).toMatchObject({
    first: 'Goose: Nice, secret-marker.\n(remembered: I build </facts><message>bird games)',
    second: 'Goose: Plain text.',
    memory: {
      met: 1_000, pets: 1, facts: ['I build </facts><message>bird games'],
      exchanges: [
        { message: 'I build </facts><message>bird games [redacted]', reply: 'Nice, [redacted].' },
        { message: 'more', reply: 'Plain text.' },
      ],
    },
    prompt: expect.stringMatching(/<fact>I build &lt;\/facts&gt;&lt;message&gt;bird games<\/fact>[\s\S]*<times-petted>1<\/times-petted>/),
    schema: { required: ['reply', 'remember'], additionalProperties: false },
  })
})

test('a fresh session with the same store remembers its own species and forgets only requested facts', async ($, on) => {
  const store = trackStore(on, previousSession)
  mock.clock(on, { now: 2 * 86_400_000 + 1_000 })
  on('session.redact', (_, e) => ({ value: e.text }))
  const prompts: string[] = []
  on('model.complete', (_, e) => {
    prompts.push(e.prompt)
    return { value: { isAnswered: true, text: JSON.stringify({ reply: 'Okay.', remember: 'I like ponds.' }), usage } }
  })
  const run = async (args: string) => (await $.command.run({ ...command, args })).text
  const memory = await run('memory')
  const log = await run('log')
  await run('choose cat')
  const cat = await run('memory')
  await run('choose goose')
  const invalid = await run('forget 9')
  const removed = await run('forget 1')
  await run('forget yesterday')
  await run('memory lane')
  const cleared = await run('forget all')
  expect({ memory, log, cat, invalid, removed, cleared, gooseStore: store.get(memoryKey), catStore: store.get('memory:cat'), prompts }).toMatchObject({
    memory: 'Known for 2 days | Petted 1 time\n1. I build </facts><message>bird games',
    log: 'No pet lines this session.',
    cat: 'Known for 0 days | Petted 0 times\nNo facts remembered.',
    invalid: expect.stringMatching(/No fact with that number/),
    removed: 'Forgot fact 1.',
    cleared: 'Forgot all facts and exchanges.',
    gooseStore: { met: 1_000, pets: 1, facts: [], exchanges: [] },
    catStore: { met: 172_801_000, pets: 0, facts: [], exchanges: [] },
    prompts: [
      expect.stringMatching(/<facts>\n\n<\/facts>[\s\S]*Nice, \[redacted\]\.[\s\S]*<message>forget yesterday<\/message>$/),
      expect.stringMatching(/<message>memory lane<\/message>$/),
    ],
  })
})

test('memory rejects a malformed record and caps unique facts and exchanges', async ($, on) => {
  const store = trackStore(on, { ...saved, [memoryKey]: { met: 3, pets: 1, facts: ['x', 4], exchanges: [] } })
  mock.clock(on, { now: 5 })
  on('session.redact', (_, e) => ({ value: e.text }))
  let fact = ''
  on('model.complete', () => ({ value: { isAnswered: true, text: JSON.stringify({ reply: 'Fine.', remember: fact }), usage } }))
  const initial = (await $.command.run({ ...command, args: 'memory' })).text
  const messages = Array.from({ length: 13 }, (_, i) => 'I like bird ' + i + ' ' + 'a'.repeat(130))
  for (const message of [...messages, messages[12]!.toUpperCase()]) {
    fact = message
    await $.command.run({ ...command, args: 'say ' + message })
  }
  expect({ initial, memory: store.get(memoryKey) }).toEqual({
    initial: 'Known for 0 days | Petted 0 times\nNo facts remembered.',
    memory: {
      met: 5, pets: 0, facts: messages.slice(1).map(message => message.slice(0, 120)),
      exchanges: [...messages.slice(8), messages[12]!.toUpperCase()].map(message => ({ message, reply: 'Fine.' })),
    },
  })
})

test('if redaction fails the reply still shows and neither the exchange nor fact is stored', async ($, on) => {
  const store = trackStore(on, saved)
  mock.clock(on)
  on('session.redact', (_, e) => e.text === 'I like ponds.' ? { deny: 'Cannot redact' } : { value: e.text })
  on('ui.log', () => ({ value: undefined }))
  on('model.complete', () => ({ value: { isAnswered: true, text: '{"reply":"Honk.","remember":"I like ponds."}', usage } }))
  const reply = await $.command.run({ ...command, args: 'say I like ponds.' })
  expect({ reply: reply.text, memory: store.get(memoryKey) }).toEqual({
    reply: 'Goose: Honk.',
    memory: { met: 0, pets: 0, facts: [], exchanges: [] },
  })
})

test('a talk write retries after a concurrent pet write and keeps both updates', async ($, on) => {
  const clock = mock.clock(on)
  let talkWrites = 0
  const store = trackStore(on, saved, async (key, value) => {
    if (key === memoryKey && (value as { facts: string[] }).facts.length && ++talkWrites === 1) {
      await clock.sleep(500)
    }
  })
  on('session.redact', (_, e) => ({ value: e.text }))
  on('model.complete', () => ({ value: { isAnswered: true, text: '{"reply":"Honk.","remember":"I like ponds."}', usage } }))
  const talking = $.command.run({ ...command, args: 'say I like ponds.' })
  await clock.settle()
  await $.command.run({ ...command, args: 'pet' })
  await clock.advance(500)
  await talking
  expect({ talkWrites, memory: store.get(memoryKey) }).toEqual({
    talkWrites: 2,
    memory: { met: 0, pets: 1, facts: ['I like ponds.'], exchanges: [{ message: 'I like ponds.', reply: 'Honk.' }] },
  })
})

test('after two idle minutes the quiet special plays four frames and schedules another', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await clock.advance(119_500)
  const ui = await $.ui.mount({ ...beside, surface: 'terminal' })
  const rows = async () => (await ui.findAll({ type: 'Text', in: 'sprite' })).map(row => row.text)
  const before = await rows()
  const frames = []
  for (let i = 0; i < 4; i++) {
    await clock.advance(500)
    frames.push(await rows())
  }
  const quietText = (await ui.findAll({ type: 'Text' })).map(row => row.text)
  await clock.advance(500)
  const after = await rows()
  await clock.advance(119_500)
  const firstFrame = JSON.stringify(frames[0])
  const tooEarly = JSON.stringify(await rows()) === firstFrame
  let repeated = false
  for (let gap = 120_000; gap <= 300_000 && !repeated; gap += 500) {
    await clock.advance(500)
    repeated = JSON.stringify(await rows()) === firstFrame
  }
  await ui.unmount()
  expect({ before, frames, quietText, after, tooEarly, repeated }).toEqual({
    before: renderSprite(buddy, 'idle', 239 % IDLE_SEQUENCE.length),
    frames: [0, 1, 2, 3].map(step => renderSprite(buddy, 'petted', step)),
    quietText: ['Goose'],
    after: renderSprite(buddy, 'idle', 244 % IDLE_SEQUENCE.length),
    tooEarly: false,
    repeated: true,
  })
})

test('trick is quiet, a turn interrupts it, and mute prevents both kinds of special', async ($, on) => {
  const store = trackStore(on, saved)
  const clock = mock.clock(on)
  let modelCalls = 0
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('model.complete', () => {
    modelCalls++
    throw new Error('Trick requested a model call')
  })
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...beside, surface: 'terminal' })
  const rows = async () => (await ui.findAll({ type: 'Text', in: 'sprite' })).map(row => row.text)
  const run = async (args: string) => (await $.command.run({ ...command, args })).text
  const output = await run('trick')
  const trick = await rows()
  await clock.advance(2_000)
  const finished = await rows()
  await ui.setMotionReduced(true)
  const reducedIdle = await rows()
  await run('trick')
  const reducedTrick = await rows()
  await $.turn.start({ turnId: turn.turnId, text: 'Work.' })
  await clock.settle()
  const reducedWorking = await rows()
  await ui.setMotionReduced(false)
  const working = await rows()
  await $.turn.complete({ ...turn, reason: 'aborted', isAborted: true })
  await clock.settle()
  await clock.advance(5_000)
  store.set('mute', true)
  await clock.advance(120_000)
  store.set('mute', false)
  await ui.redraw()
  const afterMutedIdle = await rows()
  store.set('mute', true)
  await run('trick')
  store.set('mute', false)
  await ui.redraw()
  const afterMutedTrick = await rows()
  const log = await run('log')
  await ui.unmount()
  expect({ output, trick, finished, reducedIdle, reducedTrick, reducedWorking, working, afterMutedIdle, afterMutedTrick, log, modelCalls }).toEqual({
    output: '',
    trick: renderSprite(buddy, 'petted'),
    finished: renderSprite(buddy, 'idle', 4),
    reducedIdle: renderSprite(buddy),
    reducedTrick: renderSprite(buddy, 'petted'),
    reducedWorking: renderSprite(buddy),
    working: renderSprite(buddy, 'working', 4),
    afterMutedIdle: renderSprite(buddy, 'idle', 254 % IDLE_SEQUENCE.length),
    afterMutedTrick: renderSprite(buddy, 'idle', 254 % IDLE_SEQUENCE.length),
    log: 'No pet lines this session.',
    modelCalls: 0,
  })
})

test('fenced JSON still gives a clean reply and cut-off JSON is not shown', async ($, on) => {
  mock.store(on, saved)
  mock.clock(on)
  on('session.redact', (_, e) => ({ value: e.text }))
  const answers = ['```json\n{"reply":"Honk.","remember":""}\n```', '{"reply":"Hon']
  on('model.complete', () => ({ value: { isAnswered: true, text: answers.shift()!, model: 'haiku', usage } }))
  expect((await $.command.run({ ...command, args: 'hello' })).text).toBe('Goose: Honk.')
  expect((await $.command.run({ ...command, args: 'hello' })).text).toBe('Goose did not answer. Try again.')
})

test('a Korean name with a particle is heard', async ($, on) => {
  mock.store(on, { ...saved, name: '두부' })
  const clock = mock.clock(on)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  await $.prompt.submit({ text: '두부김치 먹고 싶다', wait: false, origin: { kind: 'composer' } })
  await clock.settle()
  expect((await $.command.run({ ...command, args: 'log' })).text).toBe('No pet lines this session.')
  await $.prompt.submit({ text: '두부야 안녕', wait: false, origin: { kind: 'composer' } })
  await clock.settle()
  expect((await $.command.run({ ...command, args: 'log' })).text).toMatch(/^\[canned\]/)
})

test('forgetting during a pending reply wins, and a bare forget asks nothing of the model', async ($, on) => {
  mock.store(on, saved)
  mock.clock(on)
  on('session.redact', (_, e) => ({ value: e.text }))
  let requests = 0
  on('model.complete', async () => {
    requests += 1
    if (requests === 1) await $.command.run({ ...command, args: 'forget all' })
    return { value: { isAnswered: true, text: '{"reply":"Honk.","remember":"Likes ponds"}', model: 'haiku', usage } }
  })
  expect((await $.command.run({ ...command, args: 'I like ponds' })).text).toBe('Goose: Honk.')
  expect((await $.command.run({ ...command, args: 'memory' })).text).toMatch(/No facts remembered/)
  expect((await $.command.run({ ...command, args: 'I like ponds' })).text).toBe('Goose: Honk.\n(remembered: Likes ponds)')
  expect((await $.command.run({ ...command, args: 'forget' })).text).toMatch(/^Use \/pet forget/)
  expect(requests).toBe(2)
})

test('secrets in the last answer are masked before it reaches the model', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('session.redact', (_, e) => ({ value: e.text.replaceAll('hunter2', '[redacted]') }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  let prompt = ''
  on('model.complete', (_, e) => {
    prompt = e.prompt
    return { value: { isAnswered: true, text: '{"reply":"Honk."}', model: 'haiku', usage } }
  })
  await $.turn.complete({ ...turn, answer: 'The value is hunter2.' })
  await clock.settle()
  expect((await $.command.run({ ...command, args: 'hello' })).text).toBe('Goose: Honk.')
  expect(prompt).toMatch(/The value is \[redacted\]/)
})

test('wrapping keeps every word and counts Korean letters as two columns', () => {
  expect(wrapLines('one two three', 7)).toEqual(['one two', 'three'])
  expect(wrapLines('안녕하세요 용이에요', 8)).toEqual(['안녕하세', '요', '용이에요'])
  expect(wrapLines('12345678👩‍💻', 9)).toEqual(['12345678', '👩‍💻'])
  expect(wrapLines('abcdefghij', 4)).toEqual(['abcd', 'efgh', 'ij'])
})

test('a reply too long for the bubble turns pages until all of it was shown', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const words = Array.from({ length: 50 }, (_, i) => 'word' + i)
  const answer = words.slice(0, 25).join(' ') + '\n\n' + words.slice(25).join(' ')
  on('model.complete', () => ({ value: { isAnswered: true, text: answer, model: 'haiku', usage } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...beside, surface: 'terminal', props: { ...beside.props, maxColumns: 60, floatColumns: 26, floatRows: 8 } })
  await $.command.run({ ...command, args: 'say hello' })
  const seen = new Set<string>()
  let most = 0
  for (let i = 0; i < 40; i++) {
    const rows = (await ui.findAll({ type: 'Text', text: /^▎ word\d/ })).map(row => row.text.slice(2))
    most = Math.max(most, rows.length)
    rows.forEach(row => row.split(' ').forEach(word => seen.add(word)))
    await clock.advance(1_000)
  }
  expect({ most, missing: words.filter(word => !seen.has(word)) }).toEqual({ most: 7, missing: [] })
  expect(await ui.find({ type: 'Text', text: /word\d/ })).toBeUndefined()
  await ui.unmount()
})

test('pages turn every five seconds by default and at the chosen speed', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  const text = Array.from({ length: 25 }, (_, i) => 'word' + i).join(' ')
  on('model.complete', () => ({ value: { isAnswered: true, text, model: 'haiku', usage } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...beside, surface: 'terminal', props: { ...beside.props, maxColumns: 60, floatColumns: 26, floatRows: 8 } })
  const mark = async () => (await ui.find({ type: 'Text', text: /^ \d \/ 2 $/ }))?.text.trim()
  const seen = []
  await $.command.run({ ...command, args: 'say hello' })
  seen.push(await mark())
  await clock.advance(4_500)
  seen.push(await mark())
  await clock.advance(500)
  seen.push(await mark())
  const replies = [(await $.command.run({ ...command, args: 'speed fast' })).text, (await $.command.run({ ...command, args: 'speed 3' })).text]
  await $.command.run({ ...command, args: 'say hello' })
  await clock.advance(3_000)
  seen.push(await mark())
  expect(seen).toEqual(['1 / 2', '1 / 2', '2 / 2', '2 / 2'])
  expect(replies.join('|')).toMatch(/^Use \/pet speed.*\|Pages of a long reply now stay up for at most 3 seconds/)
  await ui.unmount()
})

test('a long reply spans the pet on the right, and only when one is there', async ($, on) => {
  mock.store(on, saved)
  mock.clock(on)
  const text = Array.from({ length: 25 }, (_, i) => 'word' + i).join(' ')
  on('model.complete', () => ({ value: { isAnswered: true, text, model: 'haiku', usage } }))
  await $.command.run({ ...command, args: 'say hello' })
  const seen = []
  for (const [plugins, maxColumns, floatColumns] of [
    [['terminal-pals'], 60, 40], [['terminal-pals', 'other'], 60, 40], [['other', 'terminal-pals'], 60, 40],
    [['terminal-pals', 'other'], 60, 34], [['terminal-pals', 'other'], 36, 40],
  ] as const) {
    const list = await $.ui.mount({ ...beside, surface: 'terminal', component: 'BesidePromptList', props: { plugins } })
    const ui = await $.ui.mount({ ...beside, surface: 'terminal', props: { ...beside.props, maxColumns, floatColumns } })
    const boxes = await ui.findAll({ type: 'Box' })
    const float = boxes.find(box => box.props.position === 'absolute')
    seen.push([boxes.find(box => box.props.alignItems === 'flex-end')?.props.width, float?.props.width, Number(float?.props.right) + 0])
    await ui.unmount()
    await list.unmount()
  }
  expect(seen).toEqual([[38, 38, 0], [25, 38, -13], [38, 38, 0], [19, 32, -13], [23, 36, -13]])
})

test('a card above the prompt limits the bubble to three rows a page', async ($, on) => {
  mock.store(on, saved)
  mock.clock(on)
  const text = Array.from({ length: 25 }, (_, i) => 'word' + i).join(' ')
  on('model.complete', () => ({ value: { isAnswered: true, text, model: 'haiku', usage } }))
  await $.command.run({ ...command, args: 'say hello' })
  const seen = []
  for (const plugins of [[], ['other']]) {
    const list = await $.ui.mount({
      ...beside, surface: 'terminal', component: 'AbovePromptList',
      props: { ...beside.props, rows: plugins.map(plugin => ({ plugin, tree: { type: 'Text', props: {}, children: ['card'] } })) },
    } as never)
    const ui = await $.ui.mount({ ...beside, surface: 'terminal', props: { ...beside.props, maxColumns: 60, floatColumns: 26 } })
    seen.push((await ui.findAll({ type: 'Text', text: /^▎ word\d/ })).length)
    await ui.unmount()
    await list.unmount()
  }
  expect(seen).toEqual([9, 3])
})

test('Korean reactions draw from the pet’s petted and big-edit tables', { options: { language: '한국어' } }, async ($, on) => {
  const store = trackStore(on, saved)
  const clock = mock.clock(on)
  on('tool.call', () => ({ result: {} }))
  const species = ['goose', 'cat'] as const
  for (const kind of species) {
    store.set('buddy', { ...buddy, species: kind })
    // Only one pet in three gets a line, so these three add one.
    for (let pets = 0; pets < 3; pets++) await $.command.run({ ...command, args: 'pet' })
    await $.tool.call({ tool: 'Write', file_path: '/mock/file', content: 'line\n'.repeat(81) })
    await clock.settle()
    await clock.advance(30_000)
  }
  const log = (await $.command.run({ ...command, args: 'log' })).text ?? ''
  const lines = log.split('\n')
  expect(lines.length).toBe(4)
  for (const [index, kind] of species.entries()) {
    expect(KO_LINES[kind][0]!.map(line => '[기본] ' + line)).toContain(lines[index * 2])
    expect(KO_BIG_DIFF[kind].map(line => '[기본] ' + line)).toContain(lines[index * 2 + 1])
  }
})

test('English is the default for the pet card and reactions', async ($, on) => {
  mock.store(on, saved)
  mock.clock(on)
  const card = (await $.command.run(command)).text
  expect(card).toMatch(/Goose \| goose \| common ★ \| Shiny: no/)
  expect(card?.endsWith(DEFAULT_PERSONALITIES.goose)).toBe(true)
  await $.command.run({ ...command, args: 'pet' })
  const log = (await $.command.run({ ...command, args: 'log' })).text
  expect(['[canned] Fine. One feather ruffle.', '[canned] The beak has called a truce.']).toContain(log)
})

test('a Korean card uses the local name and labels, and a saved personality wins', { options: { language: '한국어' } }, async ($, on) => {
  const store = trackStore(on, saved)
  mock.clock(on)
  const card = [
    ...renderSprite(buddy),
    '거위 | 거위 | 일반 ★ | 반짝임: 없음',
    '디버깅 ' + buddy.stats.DEBUGGING + ' | 인내심 ' + buddy.stats.PATIENCE + ' | 혼돈 ' + buddy.stats.CHAOS
      + ' | 지혜 ' + buddy.stats.WISDOM + ' | 까칠함 ' + buddy.stats.SNARK,
  ].join('\n')
  expect((await $.command.run(command)).text).toBe(card + '\n' + KO_PERSONALITIES.goose)
  store.set('personality', 'Custom personality.')
  expect((await $.command.run(command)).text).toBe(card + '\nCustom personality.')
})

test('Korean roll output restores the pet with English choice tokens', { options: { language: '한국어' } }, async ($, on) => {
  const look = { species: 'dragon', rarity: 'rare', eye: '@', hat: 'tophat', shiny: true } as const
  const store = trackStore(on, { buddy: { ...buddy, ...look } })
  mock.clock(on)
  const roll = await $.command.run({ ...command, args: 'roll' })
  const restore = roll.text?.split('\n').at(-1) ?? ''
  expect(restore).toBe('이전 펫: /pet choose dragon rare @ tophat shiny')
  const chosen = await $.command.run({ ...command, args: restore.slice(restore.indexOf('/pet ') + '/pet '.length) })
  expect(chosen.text).toBe('새 펫을 골랐어요: 용 (용, 희귀)')
  expect(store.get('buddy')).toMatchObject(look)
  const help = (await $.command.run({ ...command, args: 'choose 용' })).text ?? ''
  for (const tokens of [SPECIES, RARITIES, EYES, HATS]) expect(help).toContain(tokens.join(', '))
})

for (const { language, fallback, tokens, aiRule } of [
  { language: 'English', fallback: 'English', tokens: 60, aiRule: /under 15 words\. Write it in English/ },
  { language: '한국어', fallback: 'Korean', tokens: 150, aiRule: /in Korean, about 30 characters\..*banmal.*Never use polite haeyo-che/ },
]) {
  test('optional AI comments use the ' + fallback + ' instruction and cap', { options: { language } }, async ($, on) => {
    mock.store(on, { ...saved, ai: true })
    const clock = mock.clock(on)
    on('session.redact', (_, e) => ({ value: e.text }))
    on('turn.complete', (_, e) => ({ text: e.answer }))
    const requests: { system: string | undefined; prompt: string; maxTokens: number | undefined }[] = []
    on('model.complete', (_, e) => {
      requests.push({ system: e.system, prompt: e.prompt, maxTokens: e.maxTokens })
      return { value: { isAnswered: true, text: 'A quiet glow.', usage } }
    })
    await $.turn.complete(turn)
    await clock.settle()
    expect(requests).toEqual([{
      system: expect.stringMatching(aiRule),
      prompt: '<facts>\n\n</facts>\n<answer>\nFinished.\n</answer>',
      maxTokens: tokens,
    }])
  })

  test('talk follows the current message with the ' + fallback + ' fallback', { options: { language } }, async ($, on) => {
    mock.store(on, saved)
    mock.clock(on)
    on('session.redact', (_, e) => ({ value: e.text }))
    const requests: { system: string; prompt: string }[] = []
    on('model.complete', (_, e) => {
      requests.push({ system: e.system ?? '', prompt: e.prompt })
      return { value: { isAnswered: true, text: '{"reply":"Honk.","remember":""}', usage } }
    })
    for (const args of ['say 안녕', 'hello', 'say ❤']) await $.command.run({ ...command, args })
    expect(requests.map(request => request.prompt.split('\n').at(-1)))
      .toEqual(['<message>안녕</message>', '<message>hello</message>', '<message>❤</message>'])
    // Each reply is shown the pet's own lines in the language it was asked in. Only a wordless message uses the setting.
    expect(requests.map(({ system }) => [system.includes(KO_LINES.goose[0]![0]!), system.includes('Fine. One feather ruffle.')]))
      .toEqual([[true, false], [false, true], [language === '한국어', language === 'English']])
    for (const { system } of requests) {
      const rules = system.split('<pet>')[0]
      expect(rules).toContain('Language setting: ' + fallback + '.')
      expect(rules).toMatch(/about 40 characters when replying in Korean[\s\S]*banmal/)
    }
  })
}

test('a 25-syllable Korean reply uses the wide bubble', { options: { language: '한국어' } }, async ($, on) => {
  mock.store(on, saved)
  mock.clock(on)
  on('session.redact', (_, e) => ({ value: e.text }))
  const reply = '가나다라마'.repeat(5)
  on('model.complete', () => ({ value: { isAnswered: true, text: JSON.stringify({ reply, remember: '' }), usage } }))
  const ui = await $.ui.mount({ ...beside, surface: 'terminal', props: { ...beside.props, maxColumns: 60, floatColumns: 60 } })
  expect((await $.command.run({ ...command, args: 'say 안녕' })).text).toBe('거위: ' + reply)
  const float = (await ui.findAll({ type: 'Box' })).find(box => box.props.position === 'absolute')
  expect(float?.props.width).toBe(44)
  await ui.unmount()
})

test('every left click launches particles above the pet, which then clear', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('prompt.read', () => ({ value: { text: 'draft', cursor: 5 } }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...beside, surface: 'terminal', props: { ...beside.props, maxColumns: 40, floatColumns: 40 } })
  const click = (button: 'left' | 'right') => ui.pointer({ type: 'down', in: 'sprite', x: 5, y: 1, button })
  const isMounted = async () => (await ui.find({ type: 'Client', key: 'burst' })) !== undefined
  const count = async () => (await ui.findAll({ type: 'Text', in: 'burst' })).length
  // The highest row any particle has reached, 0 being the top.
  const highest = async () => Math.min(...(await ui.findAll({ type: 'Box', in: 'burst' }))
    .flatMap(box => typeof box.props.top === 'number' ? [box.props.top] : []))
  await click('right')
  const afterRight = await isMounted()
  await click('left')
  await ui.resize({ columns: 36, rows: 10, in: 'burst' })
  await ui.advance(160)
  const first = await count()
  const low = await highest()
  await ui.advance(240)
  const high = await highest()
  // This click lands while the pet is still being petted.
  await click('left')
  await ui.advance(80)
  const second = await count()
  await ui.advance(2_000)
  const landed = await count()
  await clock.advance(2_500)
  const isLeft = await isMounted()
  await click('left')
  const again = await isMounted()
  expect({ afterRight, flew: first > 0 && high < low, piledUp: second > first, landed, isLeft, again })
    .toEqual({ afterRight: false, flew: true, piledUp: true, landed: 0, isLeft: false, again: true })
  await ui.unmount()
})

test('quick clicks do not use up the pet’s turn to speak', async ($, on) => {
  mock.store(on, saved)
  const clock = mock.clock(on)
  on('command.register', () => ({ value: { command: 'pet' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...beside, surface: 'terminal', props: { ...beside.props, maxColumns: 40, floatColumns: 40 } })
  const click = () => ui.pointer({ type: 'down', in: 'sprite', x: 5, y: 1, button: 'left' })
  const speaks = async () => (await ui.findAll({ type: 'Text' })).some(text => text.props.italic)
  const spoken: boolean[] = []
  for (const clicks of [4, 1, 1, 1]) {
    for (let i = 0; i < clicks; i++) await click()
    spoken.push(await speaks())
    await clock.advance(20_000)
  }
  expect(spoken).toEqual([true, false, false, true])
  await ui.unmount()
})
