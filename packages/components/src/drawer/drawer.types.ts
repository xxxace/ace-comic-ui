import type { PtAttrs } from '../_internal/pt'

export type AcDrawerSide = 'right' | 'left' | 'bottom' | 'top'
export type AcDrawerSlotKey = 'overlay' | 'content' | 'header' | 'body' | 'footer' | 'close'

export interface AcDrawerProps {
  title?: string
  description?: string
  side?: AcDrawerSide
  showClose?: boolean
  teleportTo?: string | HTMLElement
  pt?: Partial<Record<AcDrawerSlotKey, PtAttrs>>
}
