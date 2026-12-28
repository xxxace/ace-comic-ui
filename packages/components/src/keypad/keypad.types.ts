import type { PtAttrs } from '../_internal/pt'

export type AcKeypadSlotKey = 'root' | 'key' | 'dots'

export interface AcKeypadProps {
  length?: number
  disabled?: boolean
  showDots?: boolean
  pt?: Partial<Record<AcKeypadSlotKey, PtAttrs>>
}
