import type {
  AcDirection,
  AcLocaleCode,
  AcLocaleMessages,
  AcMotionPreference,
  AcSoundAdapter,
  AcThemeMode,
} from '@ace-comic/hooks'

export interface AcConfigProviderProps {
  /** Active color mode. */
  theme?: AcThemeMode
  /** Comic visual preset name (`default` | `crimson` | `cyber` | `mono` or custom). */
  preset?: string
  /** Motion preference override; still respects OS prefers-reduced-motion. */
  motion?: AcMotionPreference
  /** Text direction propagated to Teleported overlays. */
  dir?: AcDirection
  /** Built-in UI locale code for accessible labels. */
  locale?: AcLocaleCode
  /** Optional partial locale message overrides. */
  messages?: Partial<AcLocaleMessages>
  /** Starting z-index offset for overlays spawned inside this provider. */
  zIndexBase?: number
  /** Custom Teleport container for floating layers. */
  teleportTo?: string | HTMLElement
  /** Optional external sound callback adapter (core ships zero audio files). */
  soundAdapter?: AcSoundAdapter
}
