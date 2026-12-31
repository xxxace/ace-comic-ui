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
export type AcMood = 'calm' | 'balanced' | 'comic'
export type AcDirection = 'ltr' | 'rtl'
export type AcLocaleCode = 'zh-CN' | 'en-US'

export interface AcSfxLocaleMessages {
  impact: string
  tear: string
  complete: string
  quiet: string
  rumble: string
  lock: string
  alarm: string
  drop: string
  full: string
  overdrive: string
  whoosh: string
  zip: string
  chime: string
  ring: string
  tick: string
  snap: string
  swish: string
  ping: string
  pop: string
  click: string
  sparkle: string
  spin: string
  clack: string
  flip: string
  scrollSlow: string
  scrollFast: string
}

export interface AcLocaleMessages {
  dialogClose: string
  buttonLoading: string
  commandTitle: string
  confirm: string
  cancel: string
  undo: string
  removed: string
  emptyTitle: string
  searchPlaceholder: string
  noResults: string
  selectPlaceholder: string
  dragToConfirm: string
  confirmed: string
  uploadHint: string
  clear: string
  listening: string
  countdownDone: string
  countdownStart: string
  countdownPause: string
  countdownReset: string
  countdownPlusTen: string
  sfx: AcSfxLocaleMessages
}

export type AcLocaleMessageOverrides = Omit<Partial<AcLocaleMessages>, 'sfx'> & {
  sfx?: Partial<AcSfxLocaleMessages>
}

export const AC_DEFAULT_LOCALES: Record<AcLocaleCode, AcLocaleMessages> = {
  'zh-CN': {
    dialogClose: '关闭',
    buttonLoading: '加载中',
    commandTitle: '快捷命令',
    confirm: '确认',
    cancel: '取消',
    undo: '撤销',
    removed: '已移除',
    emptyTitle: '暂无内容',
    searchPlaceholder: '搜索命令或操作…',
    noResults: '未找到匹配项',
    selectPlaceholder: '请选择',
    dragToConfirm: '向右滑动确认',
    confirmed: '已确认',
    uploadHint: '拖拽文件至此或点击上传',
    clear: '清空',
    listening: '聆听中…',
    countdownDone: '时间到',
    countdownStart: '开始',
    countdownPause: '暂停',
    countdownReset: '重置',
    countdownPlusTen: '+10秒',
    sfx: {
      impact: '咚!!',
      tear: '咔嚓!!',
      complete: '完成!!',
      quiet: '静 ... ...',
      rumble: '轰',
      lock: '咔锵!!',
      alarm: '嘀嘀嘀!!',
      drop: '咚砸!!',
      full: '满格!!',
      overdrive: '爆表!!',
      whoosh: '呼──!!',
      zip: '唰──!',
      chime: '叮咚!!',
      ring: '叮铃',
      tick: '嗒!',
      snap: '啪嗒!',
      swish: '咻──!',
      ping: '喂喂!!',
      pop: '咚!',
      click: '啪!',
      sparkle: '闪耀!',
      spin: '转──',
      clack: '咔!',
      flip: '刷!',
      scrollSlow: '唰──',
      scrollFast: '咻轰!!',
    },
  },
  'en-US': {
    dialogClose: 'Close',
    buttonLoading: 'Loading',
    commandTitle: 'Command Palette',
    confirm: 'Confirm',
    cancel: 'Cancel',
    undo: 'Undo',
    removed: 'Removed',
    emptyTitle: 'No items',
    searchPlaceholder: 'Search commands…',
    noResults: 'No matching results',
    selectPlaceholder: 'Select…',
    dragToConfirm: 'Slide to confirm',
    confirmed: 'Confirmed',
    uploadHint: 'Drop files here or click to upload',
    clear: 'Clear',
    listening: 'Listening…',
    countdownDone: 'Done',
    countdownStart: 'Start',
    countdownPause: 'Pause',
    countdownReset: 'Reset',
    countdownPlusTen: '+10s',
    sfx: {
      impact: 'BOOM!!',
      tear: 'RIP!!',
      complete: 'DONE!!',
      quiet: 'shh ...',
      rumble: 'VRM',
      lock: 'CLANK!!',
      alarm: 'BEEP!!',
      drop: 'SLAM!!',
      full: 'FULL!!',
      overdrive: 'MAX!!',
      whoosh: 'WHOOSH!',
      zip: 'ZIP!',
      chime: 'DING!!',
      ring: 'RING',
      tick: 'TICK!',
      snap: 'SNAP!',
      swish: 'SWISH!',
      ping: 'HEY!!',
      pop: 'POP!',
      click: 'SNAP!',
      sparkle: 'SHINE!',
      spin: 'SPIN',
      clack: 'CLACK!',
      flip: 'FLIP!',
      scrollSlow: 'ZIP──',
      scrollFast: 'ZOOM!!',
    },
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
  mood?: Ref<AcMood>
  dir: Ref<AcDirection>
  locale: Ref<AcLocaleCode>
  messages?: Ref<AcLocaleMessageOverrides | undefined>
  zIndexBase: Ref<number>
  teleportTo: Ref<string | HTMLElement | undefined>
  impactFlash?: Ref<boolean>
  impactFlashCooldownMs?: Ref<number>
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
      ...base,
      ...override,
      sfx: {
        ...base.sfx,
        ...override.sfx,
      },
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
