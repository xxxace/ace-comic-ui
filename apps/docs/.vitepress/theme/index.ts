import './layers.css'
import '@ace-comic/ui/style.css'
import { AcConfigProvider } from '@ace-comic/ui'
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import {
  defineComponent,
  h,
  nextTick,
  onMounted,
  provide,
  ref,
  watch,
  type InjectionKey,
  type Ref,
} from 'vue'
import type { EnhanceAppContext } from 'vitepress'
import AcHome from './components/AcHome.vue'
import AcComicStage from './components/AcComicStage.vue'
import AcSceneCut, { type AcSceneCutExpose } from './components/AcSceneCut.vue'
import AcMoodSwitcher, { type DocsMood } from './components/AcMoodSwitcher.vue'
import './custom.css'
import './scene-cut.css'

const STORAGE_KEY = 'ac-docs-mood'
const PRESET_OPTIONS = new Set(['default', 'crimson', 'cyber', 'mono'])
const AC_DOCS_PRESET_KEY = Symbol.for('ac-docs-preset') as InjectionKey<Ref<string>>

const AcDocsLayout = defineComponent({
  name: 'AcDocsLayout',
  setup() {
    const { isDark } = useData()
    const mood = ref<DocsMood>('comic')
    const preset = ref<string>('default')
    const ready = ref(false)
    const sceneCutRef = ref<AcSceneCutExpose | null>(null)
    let internalThemeFlip = false
    let pendingDark: boolean | null = null

    provide(AC_DOCS_PRESET_KEY, preset)

    // Sync DOM theme attributes inside View Transitions callback so new snapshot is 100% atomic
    provide('toggle-appearance', () => {
      const nextDark = !(pendingDark ?? isDark.value)
      pendingDark = nextDark
      internalThemeFlip = true
      const apply = () => {
        isDark.value = nextDark
        if (typeof document !== 'undefined') {
          document.documentElement.dataset.theme = nextDark ? 'dark' : 'light'
          document.documentElement.classList.toggle('dark', nextDark)
        }
        if (pendingDark === nextDark) pendingDark = null
        nextTick(() => {
          internalThemeFlip = false
        })
      }
      if (!ready.value || !sceneCutRef.value) {
        apply()
        return
      }
      sceneCutRef.value.triggerTheme(nextDark ? 'to-dark' : 'to-light', apply)
    })

    onMounted(() => {
      // The appearance inline script may mark <html> dark before hydration. Vue
      // keeps prerendered attributes when hydrating, so sync the flag and force
      // one reactive flip when the initial mode is dark to repaint tokens/switch.
      const initialDark = document.documentElement.classList.contains('dark')
      if (initialDark !== isDark.value) {
        isDark.value = initialDark
      } else if (initialDark) {
        internalThemeFlip = true
        isDark.value = false
        nextTick(() => {
          isDark.value = true
          nextTick(() => {
            internalThemeFlip = false
          })
        })
      }
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY)
        if (saved === 'calm' || saved === 'balanced' || saved === 'comic') {
          mood.value = saved
        }
      } catch {
        // ignore storage restrictions
      }
      const existingPreset = document.documentElement.dataset.acPreset
      if (existingPreset && PRESET_OPTIONS.has(existingPreset)) {
        preset.value = existingPreset
      }
      document.documentElement.dataset.acMood = mood.value
      nextTick(() => {
        ready.value = true
      })
    })

    if (typeof document !== 'undefined') {
      watch(
        isDark,
        (dark, prev) => {
          document.documentElement.dataset.theme = dark ? 'dark' : 'light'
          if (ready.value && !internalThemeFlip && dark !== prev) {
            sceneCutRef.value?.triggerTheme(dark ? 'to-dark' : 'to-light')
          }
        },
        { immediate: true },
      )
      watch(mood, (next, prev) => {
        document.documentElement.dataset.acMood = next
        try {
          window.localStorage.setItem(STORAGE_KEY, next)
        } catch {
          // ignore
        }
        if (ready.value && next !== prev) {
          sceneCutRef.value?.triggerMood(next)
        }
      })
      watch(preset, (next, prev) => {
        if (next === 'default') {
          delete document.documentElement.dataset.acPreset
        } else {
          document.documentElement.dataset.acPreset = next
        }
        if (ready.value && next !== prev) {
          sceneCutRef.value?.triggerPreset(next)
        }
      })
    }

    return () =>
      h(
        AcConfigProvider,
        {
          class: 'ac-docs-shell',
          theme: isDark.value ? 'dark' : 'light',
          preset: preset.value,
          mood: mood.value,
        },
        {
          default: () => [
            h(DefaultTheme.Layout, null, {
              'nav-bar-content-after': () =>
                h(AcMoodSwitcher, {
                  modelValue: mood.value,
                  'onUpdate:modelValue': (v: DocsMood) => {
                    mood.value = v
                  },
                }),
            }),
            h(AcComicStage, { mood: mood.value }),
            h(AcSceneCut, { ref: sceneCutRef }),
          ],
        },
      )
  },
})

export default {
  extends: DefaultTheme,
  Layout: AcDocsLayout,
  enhanceApp({ app }: EnhanceAppContext) {
    app.component('AcHome', AcHome)
  },
}
