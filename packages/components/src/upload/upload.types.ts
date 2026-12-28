import type { PtAttrs } from '../_internal/pt'

export type AcUploadSlotKey = 'root' | 'input' | 'content'

export interface AcUploadProps {
  accept?: string
  multiple?: boolean
  disabled?: boolean
  screentone?: boolean
  pt?: Partial<Record<AcUploadSlotKey, PtAttrs>>
}
