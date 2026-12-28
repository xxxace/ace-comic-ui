import type { PtAttrs } from '../_internal/pt'

export type AcHalftonePlacement = 'corner-br' | 'corner-tr' | 'bottom-arc' | 'full'
export type AcHalftoneDensity = 'fine' | 'medium' | 'coarse'
export type AcHalftoneSlotKey = 'root' | 'dots' | 'content'

export interface AcHalftoneProps {
  /** Integral screen-tone shading placement anchored inside the component surface. */
  placement?: AcHalftonePlacement
  /** Dot pitch density. */
  density?: AcHalftoneDensity
  /** PassThrough attrs merged safely onto internal semantic slots. */
  pt?: Partial<Record<AcHalftoneSlotKey, PtAttrs>>
}
