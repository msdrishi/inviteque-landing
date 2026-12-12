import { alpha } from '../../core/utils.js'

/** The small spaced capitals used for the details on the printed card. */
export const caps = { textTransform: 'uppercase', letterSpacing: '0.13em', fontWeight: 600, textWrap: 'balance' }

export const pill = (palette, solid = true) => ({
  ...caps,
  display: 'inline-block',
  padding: '12px 26px',
  borderRadius: 99,
  background: solid ? palette.primary : 'transparent',
  border: `1px solid ${palette.primary}`,
  color: solid ? palette.onPrimary : palette.primary,
  fontFamily: 'var(--v2-body)',
  fontSize: 12.5,
  textDecoration: 'none',
})

export const paper = (palette) => ({
  background: palette.surface,
  borderRadius: 4,
  boxShadow: `0 18px 40px ${alpha(palette.deep, 0.16)}, inset 0 0 0 6px ${palette.surface}, inset 0 0 0 7px ${alpha(palette.accent, 0.4)}`,
})

/** White photo-print frame for the map and venue photo. */
export const print = (palette) => ({ padding: 6, background: '#fff', borderRadius: 4, boxShadow: `0 14px 30px ${alpha(palette.deep, 0.16)}` })
