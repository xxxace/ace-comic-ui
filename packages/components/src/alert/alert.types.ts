import type { PtAttrs } from '../_internal/pt'

export type AcAlertTone = 'info' | 'success' | 'warning' | 'danger'
export type AcAlertSlotKey = 'root' | 'title' | 'body' | 'close'

export interface AcAlertProps {
  tone?: AcAlertTone
  title?: string
  closable?: boolean
  pt?: Partial<Record<AcAlertSlotKey, PtAttrs>>
}
