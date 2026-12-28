import type { PtAttrs } from '../_internal/pt'

export interface AcSelectOption {
  label: string
  value: string
  disabled?: boolean
}

export type AcSelectSlotKey = 'trigger' | 'content' | 'item'

export interface AcSelectProps {
  options: AcSelectOption[]
  placeholder?: string
  disabled?: boolean
  name?: string
  required?: boolean
  teleportTo?: string | HTMLElement
  pt?: Partial<Record<AcSelectSlotKey, PtAttrs>>
}
