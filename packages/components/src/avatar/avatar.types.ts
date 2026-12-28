import type { PtAttrs } from '../_internal/pt'

export type AcAvatarSize = 'sm' | 'md' | 'lg'
export type AcAvatarShape = 'circle' | 'rounded'
export type AcAvatarSlotKey = 'root' | 'image' | 'fallback'

export interface AcAvatarProps {
  src?: string
  alt?: string
  fallback?: string
  size?: AcAvatarSize
  shape?: AcAvatarShape
  pt?: Partial<Record<AcAvatarSlotKey, PtAttrs>>
}
