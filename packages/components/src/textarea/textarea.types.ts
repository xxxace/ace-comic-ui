import type { PtAttrs } from '../_internal/pt'

export type AcTextareaSlotKey = 'root' | 'textarea' | 'count'

export interface AcTextareaProps {
  id?: string
  name?: string
  placeholder?: string
  rows?: number
  maxlength?: number
  showCount?: boolean
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  invalid?: boolean
  pt?: Partial<Record<AcTextareaSlotKey, PtAttrs>>
}
