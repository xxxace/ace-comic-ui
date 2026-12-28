import type { PtAttrs } from '../_internal/pt'

export type AcSkeletonShape = 'rect' | 'pill' | 'circle'
export type AcSkeletonSlotKey = 'root'

export interface AcSkeletonProps {
  width?: string
  height?: string
  shape?: AcSkeletonShape
  animated?: boolean
  pt?: Partial<Record<AcSkeletonSlotKey, PtAttrs>>
}
