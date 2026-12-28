import type { PtAttrs } from '../_internal/pt'

export type AcStripDirection = 'vertical' | 'horizontal'
export type AcStripGap = 'none' | 'sm' | 'md' | 'lg'
export type AcStripSlotKey = 'root'

export interface AcStripProps {
  direction?: AcStripDirection
  gap?: AcStripGap
  pt?: Partial<Record<AcStripSlotKey, PtAttrs>>
}
