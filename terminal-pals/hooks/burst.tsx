import type { ClientModule, ThemeKey } from 'claude-code'

type Particle = { x: number; y: number; dx: number; dy: number; age: number; life: number; glyph: string; color: ThemeKey }
type Props = { id: number; x: number; height: number; glyphs: string[]; color: ThemeKey }

const FRAME_MS = 80
const PER_BURST = 14

function launch({ x, height, glyphs, color }: Props): Particle[] {
  const colors: ThemeKey[] = [color, 'autoAccept', 'text']
  return Array.from({ length: PER_BURST }, (_, index) => ({
    x,
    y: height - 1,
    dx: (Math.random() - 0.5) * 2.4,
    // The strongest ones slow down just as they reach the top row.
    dy: -(0.35 + Math.random() * 0.65) * height * 0.15,
    age: 0,
    life: 10 + Math.floor(Math.random() * 9),
    glyph: glyphs[index % glyphs.length]!,
    color: colors[index % colors.length]!,
  }))
}

const Burst: ClientModule<Props, { id: number; particles: Particle[]; stop?: () => void }> = (props, surface) => {
  function tick() {
    const state = surface.state
    if (!state) return
    const particles = state.particles
      .map(p => ({ ...p, x: p.x + p.dx, y: p.y + p.dy, dx: p.dx * 0.92, dy: p.dy * 0.85, age: p.age + 1 }))
      .filter(p => p.age < p.life)
    if (!particles.length) state.stop?.()
    surface.setState({ id: state.id, particles, ...(particles.length && { stop: state.stop }) })
  }

  // A new id is a new click. Older particles keep flying, so quick clicks pile up.
  if (!surface.isMotionReduced && props.id !== surface.state?.id) {
    // Clicks between two frames arrive as one jump in the id.
    const clicks = Math.min(3, Math.max(1, props.id - (surface.state?.id ?? props.id - 1)))
    surface.setState({
      id: props.id,
      particles: [...surface.state?.particles ?? [], ...Array.from({ length: clicks }, () => launch(props)).flat()].slice(-PER_BURST * 3),
      stop: surface.state?.stop ?? surface.every(FRAME_MS, tick),
    })
  }

  const { Box, Text } = surface.elements
  const particles = surface.isMotionReduced ? [] : surface.state?.particles ?? []
  return (
    <Box height={props.height}>
      {particles.map(p => {
        // Each one fades from its own glyph to a star to a dot.
        const fade = p.age / p.life
        const glyph = fade < 0.6 ? p.glyph : fade < 0.8 ? '*' : '·'
        const left = Math.round(p.x)
        const top = Math.round(p.y)
        if (left < 0 || top < 0 || left + glyph.length > surface.columns) return null
        return (
          <Box position="absolute" left={left} top={top}>
            <Text color={fade < 0.8 ? p.color : 'inactive'} bold={fade < 0.6}>{glyph}</Text>
          </Box>
        )
      })}
    </Box>
  )
}

export default Burst
