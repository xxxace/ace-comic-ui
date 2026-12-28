import type { PtAttrs } from '../_internal/pt'

export type AcNumberInputSlotKey = 'root' | 'decrement' | 'input' | 'increment'

export interface AcNumberInputProps {
  id?: string
  name?: string
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  readonly?: boolean
  pt?: Partial<Record<AcNumberInputSlotKey, PtAttrs>>
}
