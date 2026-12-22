import type { ClientModule, ThemeKey } from 'claude-code'

const Sprite: ClientModule<{ rows: string[]; stillRows?: string[]; color: ThemeKey }> = (props, surface) => {
  surface.onPointer(event => {
    if (event.type === 'down' && (event.button === 'left' || event.button === 'right')) {
      surface.post(event.button)
    }
  })

  const { Box, Text } = surface.elements
  const rows = surface.isMotionReduced && props.stillRows ? props.stillRows : props.rows
  return <Box flexDirection="column">{rows.map(row => <Text color={props.color}>{row}</Text>)}</Box>
}

export default Sprite
