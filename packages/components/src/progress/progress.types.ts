import type { PtAttrs } from '../_internal/pt'

export type AcProgressTone = 'ink' | 'primary' | 'secondary' | 'impact' | 'success'
export type AcProgressSlotKey = 'root' | 'track' | 'indicator' | 'meta'

export interface AcProgressProps {
  value?: number
  max?: number
  tone?: AcProgressTone
  striped?: boolean
  label?: string
  showValue?: boolean
  /** Opt-in comic SFX stamp when reaching 100% (`true`/`'auto'` -> localized `locale.value.sfx.full`, or custom string). */
  sfx?: boolean | string
  pt?: Partial<Record<AcProgressSlotKey, PtAttrs>>
}
