import type { PtAttrs } from '../_internal/pt'

export type AcAlertDialogSlotKey = 'overlay' | 'content' | 'title' | 'description' | 'footer'

export interface AcAlertDialogProps {
  title: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  teleportTo?: string | HTMLElement
  pt?: Partial<Record<AcAlertDialogSlotKey, PtAttrs>>
}
