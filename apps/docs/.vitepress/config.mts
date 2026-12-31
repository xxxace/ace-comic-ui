import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vitepress'

const sidebarPath = resolve(import.meta.dirname, '../../../packages/metadata/dist/sidebar.json')
let componentItems: Array<{ text: string; link: string }>
try {
  componentItems = JSON.parse(readFileSync(sidebarPath, 'utf8'))
} catch {
  componentItems = []
}

const LAYER_ORDER = '@layer vp-theme, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;'
const VP_LAYERED_STYLE_RE =
  /vitepress\/dist\/client\/theme-default\/styles\/(?:base|components\/vp-doc)\.css$/

export default defineConfig({
  title: 'ace-comic-ui',
  description: 'Vue 3.5+ comic/ACG-styled, composable, AI-ready UI component library',
  lang: 'zh-CN',
  cleanUrls: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/logo.svg' }],
    ['link', { rel: 'preload', as: 'image', href: '/hero-bg-light.jpg' }],
    ['link', { rel: 'preload', as: 'image', href: '/hero-bg-dark.jpg' }],
    [
      'script',
      {},
      "try{var m=localStorage.getItem('ac-docs-mood');document.documentElement.dataset.acMood=(m==='calm'||m==='balanced'||m==='comic')?m:'comic'}catch(e){document.documentElement.dataset.acMood='comic'}",
    ],
  ],
  // Public raw Markdown files (/components/*.md, /llms.txt) are static assets for AI agents.
  ignoreDeadLinks: [/^\/components\/.+\.md$/, /^\/llms(-full)?\.txt$/],
  vite: {
    plugins: [
      {
        name: 'ac-layer-vitepress-styles',
        enforce: 'pre',
        transform(code, id) {
          const cleanId = id.split('?')[0].replaceAll('\\', '/')
          if (!VP_LAYERED_STYLE_RE.test(cleanId)) return
          return {
            code: `${LAYER_ORDER}\n@layer vp-theme {\n${code}\n}\n`,
            map: null,
          }
        },
      },
    ],
  },
  themeConfig: {
    logo: '/logo.svg',
    nav: [
      { text: '指南', link: '/guide/getting-started' },
      { text: '组件', link: componentItems[0]?.link ?? '/guide/getting-started' },
      { text: 'llms.txt', link: '/llms.txt', target: '_blank' },
    ],
    sidebar: [
      {
        text: '指南',
        items: [{ text: '快速开始', link: '/guide/getting-started' }],
      },
      {
        text: '组件 (Auto API)',
        items: componentItems,
      },
    ],
    search: {
      provider: 'local',
    },
  },
})
