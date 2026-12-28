import type { PtAttrs } from '../_internal/pt'

export type AcRatingSlotKey = 'root' | 'star'

export interface AcRatingProps {
  max?: number
  disabled?: boolean
  readonly?: boolean
  ariaLabel?: string
  pt?: Partial<Record<AcRatingSlotKey, PtAttrs>>
}
