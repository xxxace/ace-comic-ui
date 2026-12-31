import type { PtAttrs } from '../_internal/pt'

export type AcCountdownSlotKey = 'root' | 'time' | 'actions'

export interface AcCountdownProps {
  initialSeconds?: number
  /** Optional alarm SFX on reaching `0:00` (`'auto'` uses `locale.sfx.alarm`, default `'auto'`). */
  sfx?: boolean | 'auto' | string
  pt?: Partial<Record<AcCountdownSlotKey, PtAttrs>>
}
