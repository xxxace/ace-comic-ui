import type { PtAttrs } from '../_internal/pt'

export type AcResultStatus = 'success' | 'info' | 'warning' | 'error'
export type AcResultFx = 'quiet' | 'hero'
export type AcResultSlotKey = 'root' | 'badge' | 'title' | 'description' | 'extra'

export interface AcResultProps {
  status?: AcResultStatus
  title: string
  description?: string
  /** Optional celebration energy tier (default `quiet`; `hero` adds crisp starburst & debris). */
  fx?: AcResultFx
  /** Optional SFX label shown only when `fx="hero"` (`true`/`'auto'` uses `locale.sfx.complete`). */
  sfx?: boolean | 'auto' | string
  pt?: Partial<Record<AcResultSlotKey, PtAttrs>>
}
