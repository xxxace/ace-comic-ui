import type { PtAttrs } from '../_internal/pt'

export type AcLikeButtonSlotKey = 'root' | 'icon' | 'count'

export interface AcLikeButtonProps {
  count?: number
  disabled?: boolean
  ariaLabel?: string
  pt?: Partial<Record<AcLikeButtonSlotKey, PtAttrs>>
}
