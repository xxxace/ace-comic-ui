import type { PtAttrs } from '../_internal/pt'

export type AcStickerTone = 'surface' | 'primary' | 'secondary' | 'impact' | 'ink'
export type AcStickerSlotKey = 'root'

export interface AcStickerProps {
  tone?: AcStickerTone
  tilt?: number
  draggable?: boolean
  pt?: Partial<Record<AcStickerSlotKey, PtAttrs>>
}
