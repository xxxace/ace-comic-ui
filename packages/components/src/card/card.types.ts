import type { PtAttrs } from '../_internal/pt'

export type AcCardVariant = 'default' | 'muted' | 'impact'
export type AcCardScreentone = 'none' | 'corner'
export type AcCardSlotKey = 'root' | 'header' | 'media' | 'body' | 'footer'

export interface AcCardProps {
  /** Semantic HTML tag for the card root. */
  as?: 'article' | 'div' | 'section'
  /** Visual variant. */
  variant?: AcCardVariant
  /** Optional integral comic rim-shading dots (defaults to `none`). */
  screentone?: AcCardScreentone
  /** Enables hover lift and press feedback for clickable cards. */
  interactive?: boolean
  /** Optional header title shorthand. */
  title?: string
  /** Optional subtitle shorthand. */
  subtitle?: string
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcCardSlotKey, PtAttrs>>
}
