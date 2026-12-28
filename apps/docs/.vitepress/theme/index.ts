import './layers.css'
import '@ace-comic/ui/style.css'
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import { defineComponent, h, watch } from 'vue'
import type { EnhanceAppContext } from 'vitepress'
import AcHome from './components/AcHome.vue'
import './custom.css'

const AcDocsLayout = defineComponent({
  name: 'AcDocsLayout',
  setup() {
    const { isDark } = useData()
    if (typeof document !== 'undefined') {
      watch(
        isDark,
        (dark) => {
          document.documentElement.dataset.theme = dark ? 'dark' : 'light'
        },
        { immediate: true },
      )
    }
    return () => h(DefaultTheme.Layout)
  },
})

export default {
  extends: DefaultTheme,
  Layout: AcDocsLayout,
  enhanceApp({ app }: EnhanceAppContext) {
    app.component('AcHome', AcHome)
  },
}
