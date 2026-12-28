import type { PtAttrs } from '../_internal/pt'

export interface AcCommandItem {
  id: string
  label: string
  hint?: string
}

export type AcCommandSlotKey = 'content' | 'input' | 'list' | 'item'

export interface AcCommandProps {
  items: AcCommandItem[]
  title?: string
  placeholder?: string
  emptyText?: string
  teleportTo?: string | HTMLElement
  pt?: Partial<Record<AcCommandSlotKey, PtAttrs>>
}
