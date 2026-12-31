import type { PtAttrs } from '../_internal/pt'

export type AcBadgeTone = 'ink' | 'primary' | 'secondary' | 'impact' | 'success'
export type AcBadgeSlotKey = 'root' | 'content'

export interface AcBadgeProps {
  /** Numeric or short string counter displayed inside the badge. */
  value?: number | string
  /** Caps numeric values with `+` suffix (e.g. `99+`). */
  max?: number
  /** Renders as a compact dot instead of text. */
  dot?: boolean
  /** Color tone (defaults to `'impact'`; all tones pass WCAG AA/AAA). */
  tone?: AcBadgeTone
  /** Hides the badge indicator. */
  hidden?: boolean
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcBadgeSlotKey, PtAttrs>>
}
