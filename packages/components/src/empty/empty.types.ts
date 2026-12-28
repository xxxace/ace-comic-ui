import type { PtAttrs } from '../_internal/pt'

export type AcEmptySlotKey = 'root' | 'title' | 'description' | 'action'

export interface AcEmptyProps {
  title?: string
  description?: string
  pt?: Partial<Record<AcEmptySlotKey, PtAttrs>>
}
