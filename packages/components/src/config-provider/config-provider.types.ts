import type {
  AcDirection,
  AcLocaleCode,
  AcLocaleMessageOverrides,
  AcMood,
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
  /** Global comic energy mood (`calm` | `balanced` | `comic`; default `balanced`). */
  mood?: AcMood
  /** Text direction propagated to Teleported overlays. */
  dir?: AcDirection
  /** Built-in UI locale code for accessible labels. */
  locale?: AcLocaleCode
  /** Optional partial locale message overrides. */
  messages?: AcLocaleMessageOverrides
  /** Global kill switch for opt-in 1-frame negative impact flashes (default true; individual components still default `impactFrame` to false). */
  impactFlash?: boolean
  /** Minimum cooldown between impact flashes in ms (clamped >= 500ms; default 1000ms). */
  impactFlashCooldownMs?: number
  /** Starting z-index offset for overlays spawned inside this provider. */
  zIndexBase?: number
  /** Custom Teleport container for floating layers. */
  teleportTo?: string | HTMLElement
  /** Optional external sound callback adapter (core ships zero audio files). */
  soundAdapter?: AcSoundAdapter
}
