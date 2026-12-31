import type { PtAttrs } from '../_internal/pt'

export type AcSwitchSize = 'sm' | 'md' | 'lg'
export type AcSwitchSlotKey = 'root' | 'control' | 'thumb' | 'label'

export interface AcSwitchProps {
  id?: string
  name?: string
  disabled?: boolean
  required?: boolean
  size?: AcSwitchSize
  label?: string
  checkedLabel?: string
  uncheckedLabel?: string
  /** Opt-in comic SFX stamp on toggle (`true`/`'auto'` -> localized `啪!` / `SNAP!`, or custom string). */
  sfx?: boolean | string
  pt?: Partial<Record<AcSwitchSlotKey, PtAttrs>>
}
