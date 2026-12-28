import type { PtAttrs } from '../_internal/pt'

export type AcLightboxSlotKey = 'overlay' | 'content' | 'image' | 'caption' | 'close'

export interface AcLightboxProps {
  src: string
  alt: string
  caption?: string
  teleportTo?: string | HTMLElement
  pt?: Partial<Record<AcLightboxSlotKey, PtAttrs>>
}
