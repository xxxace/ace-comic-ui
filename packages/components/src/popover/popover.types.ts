import type { PtAttrs } from '../_internal/pt'

export type AcPopoverSide = 'top' | 'right' | 'bottom' | 'left'
export type AcPopoverAlign = 'start' | 'center' | 'end'
export type AcPopoverSlotKey = 'content' | 'arrow' | 'close'

export interface AcPopoverProps {
  side?: AcPopoverSide
  align?: AcPopoverAlign
  sideOffset?: number
  teleportTo?: string | HTMLElement
  pt?: Partial<Record<AcPopoverSlotKey, PtAttrs>>
}
