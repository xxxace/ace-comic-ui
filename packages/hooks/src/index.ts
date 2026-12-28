import {
  computed,
  inject,
  onMounted,
  onUnmounted,
  ref,
  toValue,
  watch,
  type InjectionKey,
  type MaybeRefOrGetter,
  type Ref,
} from 'vue'

export const DEFAULT_NAMESPACE = 'ac'

export interface NamespaceApi {
  namespace: string
  b: (blockSuffix?: string) => string
  e: (element: string) => string
  m: (modifier: string) => string
  is: (state: string, active?: boolean) => string
}

const isState = (state: string, active = true) => (active ? `is-${state}` : '')

/**
 * Generates BEM class names matching static compiled `.ac-*` CSS.
 * Note (ADR-0002): runtime namespace changes do not rewrite static CSS files.
 */
export function useNamespace(block: string, namespace = DEFAULT_NAMESPACE): NamespaceApi {
  const b = (blockSuffix = '') =>
    blockSuffix ? `${namespace}-${block}-${blockSuffix}` : `${namespace}-${block}`
  const e = (element: string) => `${namespace}-${block}__${element}`
  const m = (modifier: string) => `${namespace}-${block}--${modifier}`

  return { namespace, b, e, m, is: isState }
}

export interface UseControllableOptions<T> {
  modelValue: MaybeRefOrGetter<T | undefined>
  defaultValue: MaybeRefOrGetter<T>
  onChange?: (value: T) => void
}

/**
 * Unified controlled/uncontrolled reactive state helper.
 */
export function useControllable<T>(options: UseControllableOptions<T>): Ref<T> {
  const internalValue = ref(toValue(options.defaultValue)) as Ref<T>
  const isControlled = computed(() => toValue(options.modelValue) !== undefined)

  watch(
    () => toValue(options.modelValue),
    (next) => {
      if (next !== undefined) internalValue.value = next
    },
  )

  return computed<T>({
    get() {
      const controlled = toValue(options.modelValue)
      return controlled !== undefined ? controlled : internalValue.value
    },
    set(next) {
      if (!isControlled.value) internalValue.value = next
      options.onChange?.(next)
    },
  })
}

export interface FormFieldContext {
  id: string
  name?: string
  disabled?: boolean
  readonly?: boolean
  required?: boolean
  invalid?: boolean
  describedBy?: string
}

export const FORM_FIELD_KEY: InjectionKey<FormFieldContext> = Symbol('ac-form-field')

export function useFormField(): FormFieldContext | undefined {
  return inject(FORM_FIELD_KEY, undefined)
}

export type AcThemeMode = 'light' | 'dark'
export type AcMotionPreference = 'full' | 'reduced' | 'none'
export type AcDirection = 'ltr' | 'rtl'
export type AcLocaleCode = 'zh-CN' | 'en-US'

export interface AcLocaleMessages {
  dialogClose: string
  buttonLoading: string
}

export const AC_DEFAULT_LOCALES: Record<AcLocaleCode, AcLocaleMessages> = {
  'zh-CN': {
    dialogClose: '关闭',
    buttonLoading: '加载中',
  },
  'en-US': {
    dialogClose: 'Close',
    buttonLoading: 'Loading',
  },
}

export interface AcSoundAdapter {
  onPress?: () => void
  onOpen?: () => void
  onClose?: () => void
  onPop?: () => void
}

export interface AcConfigContext {
  theme: Ref<AcThemeMode>
  preset: Ref<string>
  motion: Ref<AcMotionPreference>
  dir: Ref<AcDirection>
  locale: Ref<AcLocaleCode>
  messages?: Ref<Partial<AcLocaleMessages> | undefined>
  zIndexBase: Ref<number>
  teleportTo: Ref<string | HTMLElement | undefined>
  soundAdapter?: AcSoundAdapter
}

export const AC_CONFIG_KEY: InjectionKey<AcConfigContext> = Symbol('ac-config')

export function useAcConfig(): AcConfigContext | undefined {
  return inject(AC_CONFIG_KEY, undefined)
}

/**
 * Returns localized UI messages respecting AcConfigProvider locale & overrides.
 */
export function useLocale(): Ref<AcLocaleMessages> {
  const cfg = useAcConfig()
  return computed<AcLocaleMessages>(() => {
    const code = cfg?.locale.value ?? 'zh-CN'
    const base = AC_DEFAULT_LOCALES[code] ?? AC_DEFAULT_LOCALES['zh-CN']
    const override = cfg?.messages?.value
    if (!override) return base
    return {
      dialogClose: override.dialogClose ?? base.dialogClose,
      buttonLoading: override.buttonLoading ?? base.buttonLoading,
    }
  })
}

/**
 * SSR-safe reduced motion detector combining OS preference and AcConfigProvider.
 */
export function useReducedMotion(): Ref<boolean> {
  const cfg = useAcConfig()
  const osReduced = ref(false)
  let mq: MediaQueryList | undefined

  const onChange = (event: MediaQueryListEvent) => {
    osReduced.value = event.matches
  }

  onMounted(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return
    mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    osReduced.value = mq.matches
    mq.addEventListener?.('change', onChange)
  })

  onUnmounted(() => {
    mq?.removeEventListener?.('change', onChange)
  })

  return computed(() => {
    const pref = cfg?.motion.value ?? 'full'
    return pref === 'reduced' || pref === 'none' || osReduced.value
  })
}

export const AC_Z_OFFSETS = {
  base: 0,
  sticky: 100,
  dropdown: 1000,
  overlay: 1200,
  modal: 1300,
  popover: 1400,
  toast: 1500,
  tooltip: 1600,
} as const

export type AcZLayer = keyof typeof AC_Z_OFFSETS

/**
 * Computes overlay z-index anchored to AcConfigProvider.zIndexBase (default 0 base offset -> tokens).
 */
export function useZIndex(layer: AcZLayer = 'modal'): Ref<number> {
  const cfg = useAcConfig()
  return computed(() => {
    const base = cfg?.zIndexBase.value ?? 0
    return base + AC_Z_OFFSETS[layer]
  })
}
