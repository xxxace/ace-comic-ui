import type { PtAttrs } from '../_internal/pt'

export type AcSliderSlotKey = 'root' | 'track' | 'range' | 'thumb'

export interface AcSliderProps {
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  name?: string
  ariaLabel?: string
  pt?: Partial<Record<AcSliderSlotKey, PtAttrs>>
}
