import type { PtAttrs } from '../_internal/pt'

export interface AcComboboxOption {
  label: string
  value: string
  disabled?: boolean
}

export type AcComboboxSlotKey = 'root' | 'input' | 'content' | 'item'

export interface AcComboboxProps {
  options: AcComboboxOption[]
  placeholder?: string
  emptyText?: string
  disabled?: boolean
  teleportTo?: string | HTMLElement
  pt?: Partial<Record<AcComboboxSlotKey, PtAttrs>>
}
