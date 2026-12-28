import type { PtAttrs } from '../_internal/pt'

export type AcCountdownSlotKey = 'root' | 'time' | 'actions'

export interface AcCountdownProps {
  initialSeconds?: number
  pt?: Partial<Record<AcCountdownSlotKey, PtAttrs>>
}
