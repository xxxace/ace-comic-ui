import type { PtAttrs } from '../_internal/pt'

export type AcProgressTone = 'ink' | 'primary' | 'secondary' | 'impact' | 'success'
export type AcProgressSlotKey = 'root' | 'track' | 'indicator' | 'meta'

export interface AcProgressProps {
  value?: number
  max?: number
  tone?: AcProgressTone
  striped?: boolean
  label?: string
  showValue?: boolean
  pt?: Partial<Record<AcProgressSlotKey, PtAttrs>>
}
