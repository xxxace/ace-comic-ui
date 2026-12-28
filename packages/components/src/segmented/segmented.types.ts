import type { PtAttrs } from '../_internal/pt'

export interface AcSegmentedOption {
  label: string
  value: string
  disabled?: boolean
}

export type AcSegmentedSlotKey = 'root' | 'item'

export interface AcSegmentedProps {
  options: AcSegmentedOption[]
  disabled?: boolean
  pt?: Partial<Record<AcSegmentedSlotKey, PtAttrs>>
}
