import type { PtAttrs } from '../_internal/pt'

export interface AcRadioOption {
  label: string
  value: string
  disabled?: boolean
}

export type AcRadioGroupOrientation = 'horizontal' | 'vertical'
export type AcRadioGroupSlotKey = 'root' | 'item' | 'indicator' | 'label'

export interface AcRadioGroupProps {
  name?: string
  orientation?: AcRadioGroupOrientation
  disabled?: boolean
  required?: boolean
  options?: AcRadioOption[]
  pt?: Partial<Record<AcRadioGroupSlotKey, PtAttrs>>
}
