import type { PtAttrs } from '../_internal/pt'

export type AcSpinnerSize = 'sm' | 'md' | 'lg'
export type AcSpinnerSlotKey = 'root' | 'ring' | 'label'

export interface AcSpinnerProps {
  size?: AcSpinnerSize
  label?: string
  /** Optional comic SFX stamp around the ring (`'auto'` uses locale `sfx.spin`, or custom string like `'转'`). */
  orbitText?: string
  pt?: Partial<Record<AcSpinnerSlotKey, PtAttrs>>
}
