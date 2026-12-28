import type { PtAttrs } from '../_internal/pt'

export type AcSpinnerSize = 'sm' | 'md' | 'lg'
export type AcSpinnerSlotKey = 'root' | 'ring' | 'label'

export interface AcSpinnerProps {
  size?: AcSpinnerSize
  label?: string
  pt?: Partial<Record<AcSpinnerSlotKey, PtAttrs>>
}
