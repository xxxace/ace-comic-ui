import type { PtAttrs } from '../_internal/pt'

export type AcTagVariant = 'solid' | 'outline' | 'subtle'
export type AcTagTone = 'default' | 'primary' | 'secondary' | 'impact' | 'success' | 'warning' | 'info'
export type AcTagSize = 'sm' | 'md'
export type AcTagShape = 'pill' | 'rounded'
export type AcTagSlotKey = 'root' | 'label' | 'close'

export interface AcTagProps {
  variant?: AcTagVariant
  tone?: AcTagTone
  size?: AcTagSize
  shape?: AcTagShape
  closable?: boolean
  closeLabel?: string
  pt?: Partial<Record<AcTagSlotKey, PtAttrs>>
}
