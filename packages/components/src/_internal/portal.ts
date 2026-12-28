import { computed, type ComputedRef } from 'vue'
import { useAcConfig } from '@ace-comic/hooks'

export interface AcPortalThemeAttrs {
  'data-theme': string
  'data-ac-preset': string
  'data-ac-motion': string
  dir: 'ltr' | 'rtl'
}

/**
 * Re-attaches AcConfigProvider theme/preset/motion/dir attributes to Teleported overlays
 * so local provider scopes do not break when floating content mounts under `<body>`.
 */
export function useAcPortalAttrs(): ComputedRef<AcPortalThemeAttrs> {
  const cfg = useAcConfig()
  return computed<AcPortalThemeAttrs>(() => ({
    'data-theme': cfg?.theme.value ?? 'light',
    'data-ac-preset': cfg?.preset.value ?? 'default',
    'data-ac-motion': cfg?.motion.value ?? 'full',
    dir: cfg?.dir.value ?? 'ltr',
  }))
}

/**
 * Resolves Teleport target, honoring explicit prop override before AcConfigProvider.teleportTo.
 */
export function useAcTeleportTo(
  override: () => string | HTMLElement | undefined,
): ComputedRef<string | HTMLElement | undefined> {
  const cfg = useAcConfig()
  return computed(() => override() ?? cfg?.teleportTo.value)
}
