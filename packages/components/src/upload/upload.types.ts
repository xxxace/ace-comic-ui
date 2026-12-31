import type { PtAttrs } from '../_internal/pt'

export type AcUploadSlotKey = 'root' | 'input' | 'content'

export interface AcUploadProps {
  accept?: string
  multiple?: boolean
  disabled?: boolean
  screentone?: boolean
  /** Optional comic drop SFX (`false` | `'auto'` | custom glyph, default `false`). */
  sfx?: boolean | 'auto' | string
  pt?: Partial<Record<AcUploadSlotKey, PtAttrs>>
}
