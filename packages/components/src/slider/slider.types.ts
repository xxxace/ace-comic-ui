import type { PtAttrs } from '../_internal/pt'

export type AcSliderSlotKey = 'root' | 'track' | 'range' | 'thumb'

export interface AcSliderProps {
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  name?: string
  ariaLabel?: string
  /** Optional kinetic drag/turbo SFX (`false` | `'auto'` | custom glyph). */
  sfx?: boolean | 'auto' | string
  pt?: Partial<Record<AcSliderSlotKey, PtAttrs>>
}
