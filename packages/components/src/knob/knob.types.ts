import type { PtAttrs } from '../_internal/pt'

export type AcKnobSlotKey = 'root' | 'dial' | 'label'

export interface AcKnobProps {
  min?: number
  max?: number
  step?: number
  size?: number
  label?: string
  /** Opt-in mouse wheel control (default false to prevent hijacking page scroll). */
  wheel?: boolean
  /** Optional progressive comic SFX (`false` | `true` | `'auto'` | custom stamp glyph). */
  sfx?: boolean | 'auto' | string
  disabled?: boolean
  pt?: Partial<Record<AcKnobSlotKey, PtAttrs>>
}
