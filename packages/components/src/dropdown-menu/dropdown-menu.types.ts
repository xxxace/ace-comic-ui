import type { PtAttrs } from '../_internal/pt'

export interface AcDropdownMenuItem {
  label: string
  value: string
  disabled?: boolean
  danger?: boolean
  separator?: boolean
}

export type AcDropdownMenuSlotKey = 'content' | 'item'

export interface AcDropdownMenuProps {
  items: AcDropdownMenuItem[]
  sideOffset?: number
  teleportTo?: string | HTMLElement
  pt?: Partial<Record<AcDropdownMenuSlotKey, PtAttrs>>
}
