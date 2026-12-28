import type { PtAttrs } from '../_internal/pt'

export type AcImageFit = 'cover' | 'contain' | 'fill'
export type AcImageSlotKey = 'root' | 'img' | 'fallback'

export interface AcImageProps {
  src: string
  alt: string
  fit?: AcImageFit
  aspectRatio?: string
  lazy?: boolean
  bordered?: boolean
  pt?: Partial<Record<AcImageSlotKey, PtAttrs>>
}
