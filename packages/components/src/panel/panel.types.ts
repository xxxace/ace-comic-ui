import type { PtAttrs } from '../_internal/pt'

export type AcPanelTag = 'div' | 'section' | 'article' | 'aside' | 'main'
export type AcPanelVariant = 'default' | 'muted' | 'impact' | 'flat'
export type AcPanelPadding = 'none' | 'sm' | 'md' | 'lg'
export type AcPanelRadius = 'none' | 'sm' | 'md' | 'lg'
export type AcPanelShadow = 'none' | 'sm' | 'md' | 'lg' | 'accent'
export type AcPanelHalftone = 'none' | 'corner' | 'full'
export type AcPanelTilt = 'none' | 'left' | 'right'
export type AcPanelSlotKey = 'root' | 'body'

export interface AcPanelProps {
  /** Semantic HTML tag for the panel root. */
  as?: AcPanelTag
  /** Visual surface/border preset. */
  variant?: AcPanelVariant
  /** Inner spacing scale. */
  padding?: AcPanelPadding
  /** Border radius scale. */
  radius?: AcPanelRadius
  /** Hard offset shadow scale or accent-colored shadow. */
  shadow?: AcPanelShadow
  /** Optional pure-CSS comic halftone screen overlay. */
  halftone?: AcPanelHalftone
  /** Subtle decorative panel tilt (avoid on dense form surfaces). */
  tilt?: AcPanelTilt
  /** Toggle visible ink border (`true` preserves `forced-colors` clarity). */
  bordered?: boolean
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcPanelSlotKey, PtAttrs>>
}
