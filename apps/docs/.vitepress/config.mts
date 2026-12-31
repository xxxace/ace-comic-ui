import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type DefaultTheme } from 'vitepress'

// GitHub Pages project site: https://xxxace.github.io/ace-comic-ui/
const DOCS_BASE = '/ace-comic-ui/'

const sidebarPath = resolve(import.meta.dirname, '../../../packages/metadata/dist/sidebar.json')
let sidebarEntries: Array<{ text: string; zhText?: string; slug: string }>
try {
  sidebarEntries = JSON.parse(readFileSync(sidebarPath, 'utf8'))
} catch {
  sidebarEntries = []
}

const componentItems = (prefix: string, zh = false): DefaultTheme.SidebarItem[] =>
  sidebarEntries.map((entry) => ({
    text: zh ? (entry.zhText ?? entry.text) : entry.text,
    link: `${prefix}/components/${entry.slug}`,
  }))

const LAYER_ORDER = '@layer vp-theme, ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;'
const VP_LAYERED_STYLE_RE =
  /vitepress\/dist\/client\/theme-default\/styles\/(?:base|components\/vp-doc)\.css$/

const zhThemeConfig: DefaultTheme.Config = {
  logo: '/logo.svg',
  nav: [
    { text: '指南', link: '/guide/getting-started' },
    { text: '组件', link: componentItems('', true)[0]?.link ?? '/guide/getting-started' },
    { text: 'llms.txt', link: `${DOCS_BASE}llms.txt`, target: '_blank' },
  ],
  sidebar: [
    {
      text: '指南',
      items: [{ text: '快速开始', link: '/guide/getting-started' }],
    },
    {
      text: '组件 (Auto API)',
      items: componentItems('', true),
    },
  ],
  outline: { level: [2, 3], label: '本页目录' },
  docFooter: { prev: '上一页', next: '下一页' },
  lastUpdated: { text: '最后更新于' },
  darkModeSwitchLabel: '外观',
  lightModeSwitchTitle: '切换到浅色模式',
  darkModeSwitchTitle: '切换到深色模式',
  sidebarMenuLabel: '目录',
  returnToTopLabel: '回到顶部',
  langMenuLabel: '切换语言',
  notFound: {
    title: '页面不存在',
    quote: '页面可能已被移动或删除。',
    linkLabel: '返回首页',
    linkText: '返回首页',
  },
  search: {
    provider: 'local',
    options: {
      translations: {
        button: { buttonText: '搜索文档', buttonAriaLabel: '搜索文档' },
        modal: {
          displayDetails: '显示详情列表',
          resetButtonTitle: '清除查询条件',
          backButtonTitle: '关闭搜索',
          noResultsText: '未找到相关结果',
          footer: {
            selectText: '选择',
            navigateText: '切换',
            closeText: '关闭',
          },
        },
      },
    },
  },
}

const enThemeConfig: DefaultTheme.Config = {
  logo: '/logo.svg',
  nav: [
    { text: 'Guide', link: '/en/guide/getting-started' },
    { text: 'Components', link: componentItems('/en')[0]?.link ?? '/en/guide/getting-started' },
    { text: 'llms.txt', link: `${DOCS_BASE}en/llms.txt`, target: '_blank' },
  ],
  sidebar: [
    {
      text: 'Guide',
      items: [{ text: 'Getting Started', link: '/en/guide/getting-started' }],
    },
    {
      text: 'Components (Auto API)',
      items: componentItems('/en'),
    },
  ],
  search: {
    provider: 'local',
  },
}

export default defineConfig({
  title: 'ace-comic-ui',
  description: '冷白电青漫画风格、可组合、面向 AI 的 Vue 3.5+ 组件库',
  base: DOCS_BASE,
  cleanUrls: true,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${DOCS_BASE}logo.svg` }],
    ['link', { rel: 'preload', as: 'image', href: `${DOCS_BASE}hero-bg-light.jpg` }],
    ['link', { rel: 'preload', as: 'image', href: `${DOCS_BASE}hero-bg-dark.jpg` }],
    [
      'script',
      {},
      "try{var m=localStorage.getItem('ac-docs-mood');document.documentElement.dataset.acMood=(m==='calm'||m==='balanced'||m==='comic')?m:'comic'}catch(e){document.documentElement.dataset.acMood='comic'}",
    ],
  ],
  // Chinese is the default locale served from the site root; English mirrors under /en/.
  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'ace-comic-ui',
      description: '冷白电青漫画风格、可组合、面向 AI 的 Vue 3.5+ 组件库',
      markdown: {
        container: {
          noteLabel: '注意',
          tipLabel: '提示',
          warningLabel: '警告',
          dangerLabel: '危险',
          infoLabel: '信息',
          detailsLabel: '详情',
          importantLabel: '重要',
          cautionLabel: '小心',
        },
        codeCopyButtonTitle: '复制代码',
      },
      themeConfig: zhThemeConfig,
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'ace-comic-ui',
      description: 'Vue 3.5+ comic/ACG-styled, composable, AI-ready UI component library',
      themeConfig: enThemeConfig,
    },
  },
  // Public raw Markdown files (/components/*.md, /en/components/*.md, /llms*.txt) are static assets for AI agents.
  ignoreDeadLinks: [/^(\/en)?\/components\/.+\.md$/, /^(\/en)?\/llms(-full)?\.txt$/],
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
  },
})
