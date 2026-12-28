import type { PtAttrs } from '../_internal/pt'

export type AcDividerOrientation = 'horizontal' | 'vertical'
export type AcDividerVariant = 'solid' | 'dashed' | 'thick'
export type AcDividerSlotKey = 'root' | 'label'

export interface AcDividerProps {
  orientation?: AcDividerOrientation
  variant?: AcDividerVariant
  label?: string
  pt?: Partial<Record<AcDividerSlotKey, PtAttrs>>
}
