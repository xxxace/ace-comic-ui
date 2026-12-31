import type { PtAttrs } from '../_internal/pt'

export type AcLikeButtonSlotKey = 'root' | 'icon' | 'count'

export interface AcLikeButtonProps {
  count?: number
  disabled?: boolean
  ariaLabel?: string
  /** Opt-in comic SFX sticker on like (`true`/`'auto'` -> localized `咚!` / `POP!`, or custom string). */
  sfx?: boolean | string
  pt?: Partial<Record<AcLikeButtonSlotKey, PtAttrs>>
}
