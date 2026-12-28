import type { PtAttrs } from '../_internal/pt'

export type AcDialogVariant = 'default' | 'impact'
export type AcDialogSize = 'sm' | 'md' | 'lg'
export type AcDialogSlotKey =
  | 'overlay'
  | 'content'
  | 'header'
  | 'title'
  | 'description'
  | 'body'
  | 'footer'
  | 'close'

export interface AcDialogProps {
  /** Dialog heading displayed in the header and bound via `aria-labelledby`. */
  title?: string
  /** Optional description bound via `aria-describedby`. */
  description?: string
  /** Visual style (`impact` uses stronger 3px border and accent hard shadow). */
  variant?: AcDialogVariant
  /** Maximum panel width preset. */
  size?: AcDialogSize
  /** Whether to display the top-right close button. */
  showClose?: boolean
  /** Override accessible label for the close button. */
  closeLabel?: string
  /** Custom Teleport destination (defaults to `AcConfigProvider.teleportTo` or `body`). */
  teleportTo?: string | HTMLElement
  /** Whether opening the dialog traps focus and marks background inert. */
  modal?: boolean
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcDialogSlotKey, PtAttrs>>
}

export interface AcDialogContentProps {
  variant?: AcDialogVariant
  size?: AcDialogSize
  showClose?: boolean
  closeLabel?: string
  teleportTo?: string | HTMLElement
  pt?: Partial<Pick<Record<AcDialogSlotKey, PtAttrs>, 'overlay' | 'content' | 'close'>>
}
