import type { PtAttrs } from '../_internal/pt'

export type AcFormSlotKey = 'root'

export interface AcFormProps {
  /** Native form novalidate flag (recommended when running schema validation). */
  novalidate?: boolean
  pt?: Partial<Record<AcFormSlotKey, PtAttrs>>
}
