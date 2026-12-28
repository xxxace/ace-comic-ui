import type { PtAttrs } from '../_internal/pt'

export type AcInputSize = 'sm' | 'md' | 'lg'
export type AcInputShape = 'pill' | 'rounded'
export type AcInputSlotKey = 'root' | 'input' | 'leading' | 'trailing' | 'clear'

export interface AcInputProps {
  id?: string
  name?: string
  type?: string
  placeholder?: string
  size?: AcInputSize
  shape?: AcInputShape
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  invalid?: boolean
  clearable?: boolean
  autocomplete?: string
  describedBy?: string
  pt?: Partial<Record<AcInputSlotKey, PtAttrs>>
}

export interface AcInputExpose {
  focus: () => void
  blur: () => void
  select: () => void
}
