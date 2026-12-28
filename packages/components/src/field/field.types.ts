import type { PtAttrs } from '../_internal/pt'

export type AcFieldSlotKey = 'root' | 'label' | 'control' | 'hint' | 'error'

export interface AcFieldProps {
  id?: string
  name?: string
  label?: string
  hint?: string
  error?: string
  required?: boolean
  disabled?: boolean
  readonly?: boolean
  pt?: Partial<Record<AcFieldSlotKey, PtAttrs>>
}
