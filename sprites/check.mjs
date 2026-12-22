import fs from 'fs'
const [file, ...species] = process.argv.slice(2)
const want = { working: 2, happy: 2, worried: 2, talking: 2, petted: 4 }
const original = fs.readFileSync(new URL('./original-sprites.ts', import.meta.url), 'utf8')
const allowed = new Set([...original, ...Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i))])
const data = JSON.parse(fs.readFileSync(file, 'utf8')), bad = []
if (Object.keys(data).sort().join() !== [...species].sort().join()) bad.push('species: ' + Object.keys(data))
for (const s of Object.keys(data)) {
  if (Object.keys(data[s]).sort().join() !== Object.keys(want).sort().join()) bad.push(s + ' moods')
  for (const [m, n] of Object.entries(want)) {
    const frames = data[s][m] ?? []
    if (frames.length !== n) bad.push(`${s}.${m}: ${frames.length} frames, want ${n}`)
    if (new Set(frames.map(f => f.join('\n'))).size !== frames.length) bad.push(`${s}.${m}: repeated frame`)
    frames.forEach((f, i) => {
      if (f.length !== 5) bad.push(`${s}.${m}[${i}]: ${f.length} rows`)
      if (f[0]?.trim()) bad.push(`${s}.${m}[${i}]: row 0 must be blank, hats go there`)
      f.forEach((r, y) => {
        const d = r.replaceAll('{E}', '.')
        if ([...d].length !== 12) bad.push(`${s}.${m}[${i}] row ${y}: ${[...d].length} columns`)
        for (const c of d) if (!allowed.has(c) || c === '\n') bad.push(`${s}.${m}[${i}] row ${y}: character ${c}`)
      })
    })
  }
}
const sheet = Object.entries(data).map(([s, moods]) => s.toUpperCase() + '\n' + Object.entries(moods).map(([m, fs]) =>
  m + '\n' + [0, 1, 2, 3, 4].map(y => fs.map(f => (f[y] ?? '').replaceAll('{E}', '·')).join(' | ')).join('\n')).join('\n')).join('\n\n')
fs.writeFileSync(file.replace('.json', '.sheet.txt'), sheet)
console.log(bad.length ? bad.join('\n') : 'OK'); process.exit(bad.length ? 1 : 0)
