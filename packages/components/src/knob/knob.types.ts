import type { PtAttrs } from '../_internal/pt'

export type AcKnobSlotKey = 'root' | 'dial' | 'label'

export interface AcKnobProps {
  min?: number
  max?: number
  step?: number
  size?: number
  label?: string
  disabled?: boolean
  pt?: Partial<Record<AcKnobSlotKey, PtAttrs>>
}
