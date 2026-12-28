import type { PtAttrs } from '../_internal/pt'

export type AcSlideConfirmSlotKey = 'root' | 'track' | 'thumb' | 'label'

export interface AcSlideConfirmProps {
  label?: string
  confirmedLabel?: string
  disabled?: boolean
  pt?: Partial<Record<AcSlideConfirmSlotKey, PtAttrs>>
}
