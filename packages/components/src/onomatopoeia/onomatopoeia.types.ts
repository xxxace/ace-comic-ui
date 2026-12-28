import type { PtAttrs } from '../_internal/pt'

export type AcOnomatopoeiaTone = 'ink' | 'primary' | 'secondary' | 'impact'
export type AcOnomatopoeiaSize = 'sm' | 'md' | 'lg' | 'xl'
export type AcOnomatopoeiaSlotKey = 'root' | 'text'

export interface AcOnomatopoeiaProps {
  /** Explicit SFX text. Never auto-generates placeholder text if omitted. */
  text?: string
  /** Color tone for fill and accent backing. */
  tone?: AcOnomatopoeiaTone
  /** Display scale. */
  size?: AcOnomatopoeiaSize
  /** Rotates text with comic SFX tilt (`--ac-tilt-sfx` when true). */
  tilted?: boolean
  /** Plays a one-shot pop entrance animation on mount (respects reduced motion). */
  pop?: boolean
  /** Marks the SFX element as purely decorative (`aria-hidden="true"`). */
  decorative?: boolean
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcOnomatopoeiaSlotKey, PtAttrs>>
}
