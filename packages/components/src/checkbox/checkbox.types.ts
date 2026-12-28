import type { PtAttrs } from '../_internal/pt'

export type AcCheckboxState = boolean | 'indeterminate'
export type AcCheckboxSlotKey = 'root' | 'control' | 'indicator' | 'label'

export interface AcCheckboxProps {
  id?: string
  name?: string
  value?: string
  label?: string
  disabled?: boolean
  required?: boolean
  invalid?: boolean
  pt?: Partial<Record<AcCheckboxSlotKey, PtAttrs>>
}
