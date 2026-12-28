import type { PtAttrs } from '../_internal/pt'

export interface AcListItem {
  id: string
  title: string
  description?: string
}

export type AcListSlotKey = 'root' | 'item' | 'title' | 'description' | 'action'

export interface AcListProps {
  items: AcListItem[]
  bordered?: boolean
  pt?: Partial<Record<AcListSlotKey, PtAttrs>>
}
