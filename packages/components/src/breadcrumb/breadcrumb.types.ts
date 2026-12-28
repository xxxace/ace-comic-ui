import type { PtAttrs } from '../_internal/pt'

export interface AcBreadcrumbItem {
  label: string
  href?: string
}

export type AcBreadcrumbSlotKey = 'root' | 'list' | 'item' | 'separator'

export interface AcBreadcrumbProps {
  items: AcBreadcrumbItem[]
  separator?: string
  ariaLabel?: string
  pt?: Partial<Record<AcBreadcrumbSlotKey, PtAttrs>>
}
