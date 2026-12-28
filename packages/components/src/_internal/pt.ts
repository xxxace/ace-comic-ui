import { mergeProps, type HTMLAttributes } from 'vue'

export type PtAttrs = HTMLAttributes & Record<string, unknown>

/**
 * Safely merges PassThrough (`pt`) attrs, internal attrs, and fallthrough `$attrs`
 * using Vue's `mergeProps` so `class`, `style`, and event handlers compose instead of clobbering.
 */
export function mergePtAttrs(
  ...sources: Array<PtAttrs | undefined>
): Record<string, unknown> {
  const present: Record<string, unknown>[] = []
  for (const src of sources) {
    if (src) present.push(src)
  }
  if (present.length === 0) return {}
  return mergeProps(...present)
}
