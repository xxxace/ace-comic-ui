import type { PtAttrs } from '../_internal/pt'

export type AcPinInputSlotKey = 'root' | 'input'

export interface AcPinInputProps {
  length?: number
  mask?: boolean
  disabled?: boolean
  placeholder?: string
  otp?: boolean
  pt?: Partial<Record<AcPinInputSlotKey, PtAttrs>>
}
