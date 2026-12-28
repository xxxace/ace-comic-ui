import type { PtAttrs } from '../_internal/pt'

export type AcSwitchSize = 'sm' | 'md' | 'lg'
export type AcSwitchSlotKey = 'root' | 'control' | 'thumb' | 'label'

export interface AcSwitchProps {
  id?: string
  name?: string
  disabled?: boolean
  required?: boolean
  size?: AcSwitchSize
  label?: string
  checkedLabel?: string
  uncheckedLabel?: string
  pt?: Partial<Record<AcSwitchSlotKey, PtAttrs>>
}
