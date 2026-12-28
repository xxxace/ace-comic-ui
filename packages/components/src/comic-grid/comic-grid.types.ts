import type { PtAttrs } from '../_internal/pt'

export type AcComicGridSlotKey = 'root'

export interface AcComicGridProps {
  columns?: number
  gap?: string
  pt?: Partial<Record<AcComicGridSlotKey, PtAttrs>>
}
