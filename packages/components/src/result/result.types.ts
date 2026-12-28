import type { PtAttrs } from '../_internal/pt'

export type AcResultStatus = 'success' | 'info' | 'warning' | 'error'
export type AcResultSlotKey = 'root' | 'badge' | 'title' | 'description' | 'extra'

export interface AcResultProps {
  status?: AcResultStatus
  title: string
  description?: string
  pt?: Partial<Record<AcResultSlotKey, PtAttrs>>
}
