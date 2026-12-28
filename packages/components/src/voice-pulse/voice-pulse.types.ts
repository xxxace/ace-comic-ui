import type { PtAttrs } from '../_internal/pt'

export type AcVoicePulseSlotKey = 'root' | 'button' | 'label'

export interface AcVoicePulseProps {
  label?: string
  disabled?: boolean
  pt?: Partial<Record<AcVoicePulseSlotKey, PtAttrs>>
}
