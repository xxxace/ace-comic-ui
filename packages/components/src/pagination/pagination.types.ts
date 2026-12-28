import type { PtAttrs } from '../_internal/pt'

export type AcPaginationSlotKey = 'root' | 'item' | 'nav'

export interface AcPaginationProps {
  total: number
  itemsPerPage?: number
  siblingCount?: number
  pt?: Partial<Record<AcPaginationSlotKey, PtAttrs>>
}
