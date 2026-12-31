import type { PtAttrs } from '../_internal/pt'

export type AcSlideConfirmSlotKey = 'root' | 'track' | 'thumb' | 'label'

export interface AcSlideConfirmProps {
  label?: string
  confirmedLabel?: string
  /** Optional comic lock SFX shown on confirm (`'auto'` uses `locale.sfx.lock`, e.g. `咔锵!!` / `CLANK!!`). */
  sfx?: boolean | 'auto' | string
  disabled?: boolean
  pt?: Partial<Record<AcSlideConfirmSlotKey, PtAttrs>>
}
