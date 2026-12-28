import type { PtAttrs } from '../_internal/pt'

export type AcSpeedLinesMode = 'focus' | 'burst' | 'horizontal'
export type AcSpeedLinesTone = 'ink' | 'primary' | 'secondary' | 'impact'
export type AcSpeedLinesSlotKey = 'root' | 'rays' | 'content'

export interface AcSpeedLinesProps {
  /** Radial focus lines, dramatic explosion burst, or horizontal motion lines. */
  mode?: AcSpeedLinesMode
  /** Color tone for the rays. */
  tone?: AcSpeedLinesTone
  /** Whether rays are visible (for controlled one-shot bursts). */
  active?: boolean
  /** Visual ray intensity (`0`–`1`). */
  opacity?: number
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcSpeedLinesSlotKey, PtAttrs>>
}
