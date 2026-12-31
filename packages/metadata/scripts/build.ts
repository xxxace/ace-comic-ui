import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { join, resolve } from 'node:path'
import { createChecker } from 'vue-component-meta'

const pkgDir = resolve(import.meta.dirname, '..')
const distDir = join(pkgDir, 'dist')
const componentsPkgDir = resolve(pkgDir, '../components')
const componentsSrc = join(componentsPkgDir, 'src')
const docsDir = resolve(pkgDir, '../../apps/docs')
const docsPublic = join(docsDir, 'public')
const docsComponents = join(docsDir, 'components')
const docsEnComponents = join(docsDir, 'en', 'components')
const docsPublicComponents = join(docsPublic, 'components')
const docsPublicEnComponents = join(docsPublic, 'en', 'components')

mkdirSync(distDir, { recursive: true })
mkdirSync(docsPublic, { recursive: true })
mkdirSync(docsEnComponents, { recursive: true })
rmSync(docsComponents, { recursive: true, force: true })
rmSync(docsPublicComponents, { recursive: true, force: true })
rmSync(docsPublicEnComponents, { recursive: true, force: true })
mkdirSync(docsComponents, { recursive: true })
mkdirSync(docsPublicComponents, { recursive: true })
mkdirSync(docsPublicEnComponents, { recursive: true })

type Lang = 'zh' | 'en'

const LANGS: Lang[] = ['zh', 'en']

interface PropMeta {
  name: string
  type: string
  required: boolean
  defaultValue: string
  description: string
}

interface EventMeta {
  name: string
  type: string
  description: string
}

interface SlotMeta {
  name: string
  type: string
  description: string
}

interface ExposeMeta {
  name: string
  type: string
  description: string
}

interface ComponentRecord {
  name: string
  slug: string
  status: string
  category: string
  importPath: string
  stylePath: string
  specMarkdown: Record<Lang, string>
  zhName: string
  props: PropMeta[]
  events: EventMeta[]
  slots: SlotMeta[]
  exposed: ExposeMeta[]
  demos: Array<{ name: string; relPath: string; code: string }>
}

const escapeCell = (value: string): string =>
  value.replaceAll('|', '\\|').replaceAll('\r', '').replaceAll('\n', ' ').trim() || '—'

const toPosix = (p: string): string => p.replaceAll('\\', '/')

/**
 * Chinese API-description dictionary: English JSDoc description -> Simplified Chinese.
 * Keyed by the exact source string so duplicated boilerplate is translated once.
 */
const zhApiPath = join(pkgDir, 'i18n', 'zh-api.json')
const zhApi: Record<string, string> = existsSync(zhApiPath)
  ? (JSON.parse(readFileSync(zhApiPath, 'utf8')) as Record<string, string>)
  : {}
/** Chinese display names (e.g. `AcButton 按钮`) shown only in the Chinese docs. */
const zhNamesPath = join(pkgDir, 'i18n', 'zh-components.json')
const zhComponentNames: Record<string, string> = existsSync(zhNamesPath)
  ? (JSON.parse(readFileSync(zhNamesPath, 'utf8')) as Record<string, string>)
  : {}
const missingZhDescriptions = new Set<string>()

/** Human-facing title: Chinese locale pairs the component name with its Chinese term. */
const displayName = (c: ComponentRecord, lang: Lang): string =>
  lang === 'zh' && c.zhName ? `${c.name} ${c.zhName}` : c.name

const localizeDescription = (description: string, lang: Lang): string => {
  if (!description || lang === 'en') return description
  const translated = zhApi[description]
  if (translated) return translated
  missingZhDescriptions.add(description)
  return description
}

const NONE = '—'

const T = {
  zh: {
    colon: '：',
    agentMd: {
      status: '状态',
      category: '分类',
      import: '引入',
      style: '样式',
      styleSuffix: '（需先引入 `ace-comic-ui/tokens.css`，或直接引入全量 `ace-comic-ui/style.css`）',
      apiHeading: 'API 参考（由 vue-component-meta 自动提取）',
      props: '属性',
      events: '事件',
      slots: '插槽',
      exposed: '实例方法',
      name: '名称',
      type: '类型',
      defaultValue: '默认值',
      required: '必填',
      description: '说明',
      payload: '载荷',
      yes: '是',
      no: '否',
      none: '无',
      examples: '示例',
      specification: '规格说明',
    },
    page: {
      agentsLabel: '面向 Agent 的原始 Markdown',
      usage: '引入方式',
      demos: '在线示例',
      api: 'API 参考',
    },
    demos: { basic: '基础用法', composed: '组合用法' } as Record<string, string>,
  },
  en: {
    colon: ': ',
    agentMd: {
      status: 'Status',
      category: 'Category',
      import: 'Import',
      style: 'Style',
      styleSuffix: '(import `ace-comic-ui/tokens.css` once first, or use `ace-comic-ui/style.css`)',
      apiHeading: 'API Reference (auto-extracted via vue-component-meta)',
      props: 'Props',
      events: 'Events',
      slots: 'Slots',
      exposed: 'Exposed',
      name: 'Name',
      type: 'Type',
      defaultValue: 'Default',
      required: 'Required',
      description: 'Description',
      payload: 'Payload',
      yes: 'Yes',
      no: 'No',
      none: 'None',
      examples: 'Examples',
      specification: 'Specification Notes',
    },
    page: {
      agentsLabel: 'Raw Markdown for Agents',
      usage: 'Usage',
      demos: 'Live Demos',
      api: 'API Reference',
    },
    demos: {} as Record<string, string>,
  },
} satisfies Record<Lang, unknown>

/** Bullet line: zh uses a full-width colon, en uses `Key: value`. */
const bullet = (lang: Lang, key: string, value: string): string =>
  `- **${key}**${T[lang].colon}${value}`

const checker = createChecker(toPosix(join(componentsPkgDir, 'tsconfig.json')), {
  forceUseTs: true,
})

const entries = readdirSync(componentsSrc)
  .filter((entry) => entry !== '_internal' && statSync(join(componentsSrc, entry)).isDirectory())
  .toSorted((a, b) => a.localeCompare(b))

const rewriteDemoImports = (code: string): string => {
  const replaced = code.replaceAll(
    /from\s+(['"])(?:\.\.\/index(?:\.ts)?|\.\.\/\.\.\/[a-z0-9-]+(?:\/index(?:\.ts)?)?)\1/g,
    "from 'ace-comic-ui'",
  )
  return replaced
}

/**
 * Default language (zh) lives in `SPEC.md`; the English mirror lives in `SPEC.en.md`.
 * A missing English mirror falls back to the default file so docs never silently vanish.
 */
const readSpec = (dir: string, lang: Lang): string => {
  const zhPath = join(dir, 'SPEC.md')
  const enPath = join(dir, 'SPEC.en.md')
  if (lang === 'zh') return existsSync(zhPath) ? readFileSync(zhPath, 'utf8').trim() : ''
  if (existsSync(enPath)) return readFileSync(enPath, 'utf8').trim()
  return existsSync(zhPath) ? readFileSync(zhPath, 'utf8').trim() : ''
}

const components: ComponentRecord[] = []

for (const slug of entries) {
  const full = join(componentsSrc, slug)
  const sfcPath = join(full, `${slug}.vue`)
  if (!existsSync(sfcPath)) continue

  const specZh = readSpec(full, 'zh')
  const specEn = readSpec(full, 'en')
  const statusMatch = (specZh || specEn).match(/\*\*Status\*\*:\s*(alpha|beta|stable|deprecated)/i)
  const categoryMatch = (specZh || specEn).match(/\*\*Category\*\*:\s*([a-z-]+)/i)
  const status = statusMatch?.[1]?.toLowerCase() ?? 'alpha'
  const category = categoryMatch?.[1]?.toLowerCase() ?? 'core'

  const pascal = slug
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('')
  const name = `Ac${pascal}`

  const meta = checker.getComponentMeta(toPosix(sfcPath))
  const props: PropMeta[] = meta.props
    .filter((p) => !p.global)
    .map((p) => ({
      name: p.name,
      type: p.type,
      required: p.required,
      defaultValue: p.default ?? NONE,
      description: p.description ?? '',
    }))
  const events: EventMeta[] = meta.events.map((e) => ({
    name: e.name,
    type: e.type,
    description: e.description ?? '',
  }))
  const slots: SlotMeta[] = meta.slots.map((s) => ({
    name: s.name,
    type: s.type,
    description: s.description ?? '',
  }))
  const exposed: ExposeMeta[] = meta.exposed
    .filter((ex) => !ex.name.startsWith('$'))
    .map((ex) => ({
      name: ex.name,
      type: ex.type,
      description: ex.description ?? '',
    }))

  const demosDir = join(full, 'demos')
  const demos: ComponentRecord['demos'] = []
  if (existsSync(demosDir)) {
    for (const file of readdirSync(demosDir)
      .filter((f) => f.endsWith('.vue'))
      .toSorted((a, b) => a.localeCompare(b))) {
      demos.push({
        name: file.replace(/\.vue$/, ''),
        relPath: `../../../packages/components/src/${slug}/demos/${file}`,
        code: readFileSync(join(demosDir, file), 'utf8').trim(),
      })
    }
  }

  components.push({
    name,
    slug,
    status,
    category,
    importPath: 'ace-comic-ui',
    stylePath: `ace-comic-ui/${slug}/style.css`,
    specMarkdown: { zh: specZh, en: specEn },
    zhName: zhComponentNames[slug] ?? '',
    props,
    events,
    slots,
    exposed,
    demos,
  })
}

const demoTitle = (demoName: string, lang: Lang): string => T[lang].demos[demoName] ?? demoName

function renderApiTables(c: ComponentRecord, lang: Lang): string {
  const copy = T[lang].agentMd
  const parts: string[] = []

  parts.push(`### ${copy.props}`)
  if (c.props.length === 0) {
    parts.push(`\n_${copy.none}_\n`)
  } else {
    parts.push(
      `\n| ${copy.name} | ${copy.type} | ${copy.defaultValue} | ${copy.required} | ${copy.description} |\n| :--- | :--- | :--- | :--- | :--- |`,
    )
    for (const p of c.props) {
      parts.push(
        `| \`${p.name}\` | \`${escapeCell(p.type)}\` | \`${escapeCell(p.defaultValue)}\` | ${p.required ? copy.yes : copy.no} | ${escapeCell(localizeDescription(p.description, lang))} |`,
      )
    }
    parts.push('')
  }

  parts.push(`### ${copy.events}`)
  if (c.events.length === 0) {
    parts.push(`\n_${copy.none}_\n`)
  } else {
    parts.push(`\n| ${copy.name} | ${copy.payload} | ${copy.description} |\n| :--- | :--- | :--- |`)
    for (const e of c.events) {
      parts.push(
        `| \`${e.name}\` | \`${escapeCell(e.type)}\` | ${escapeCell(localizeDescription(e.description, lang))} |`,
      )
    }
    parts.push('')
  }

  parts.push(`### ${copy.slots}`)
  if (c.slots.length === 0) {
    parts.push(`\n_${copy.none}_\n`)
  } else {
    parts.push(`\n| ${copy.name} | ${copy.type} | ${copy.description} |\n| :--- | :--- | :--- |`)
    for (const s of c.slots) {
      parts.push(
        `| \`${s.name}\` | \`${escapeCell(s.type)}\` | ${escapeCell(localizeDescription(s.description, lang))} |`,
      )
    }
    parts.push('')
  }

  if (c.exposed.length > 0) {
    parts.push(`### ${copy.exposed}`)
    parts.push(`\n| ${copy.name} | ${copy.type} | ${copy.description} |\n| :--- | :--- | :--- |`)
    for (const ex of c.exposed) {
      parts.push(
        `| \`${ex.name}\` | \`${escapeCell(ex.type)}\` | ${escapeCell(localizeDescription(ex.description, lang))} |`,
      )
    }
    parts.push('')
  }

  return parts.join('\n')
}

const agentMdPath = (lang: Lang, slug: string): string =>
  lang === 'zh' ? `/components/${slug}.md` : `/en/components/${slug}.md`

function renderAgentMd(c: ComponentRecord, lang: Lang): string {
  const t = T[lang].agentMd
  return [
    `# ${displayName(c, lang)}`,
    '',
    bullet(lang, t.status, `\`${c.status}\``),
    bullet(lang, t.category, `\`${c.category}\``),
    bullet(lang, t.import, `\`import { ${c.name} } from '${c.importPath}'\``),
    bullet(lang, t.style, `\`import '${c.stylePath}'\`${lang === 'zh' ? '' : ' '}${t.styleSuffix}`),
    '',
    `## ${t.apiHeading}`,
    '',
    renderApiTables(c, lang),
    ...(c.demos.length > 0
      ? [
          `## ${t.examples}`,
          '',
          ...c.demos.flatMap((d) => [
            `### ${demoTitle(d.name, lang)}`,
            '',
            '```vue',
            rewriteDemoImports(d.code),
            '```',
            '',
          ]),
        ]
      : []),
    ...(c.specMarkdown[lang] ? [`## ${t.specification}`, '', c.specMarkdown[lang], ''] : []),
  ].join('\n')
}

function renderDocPage(c: ComponentRecord, lang: Lang): string {
  const t = T[lang].agentMd
  const p = T[lang].page
  const colon = T[lang].colon
  const rawLink = agentMdPath(lang, c.slug)
  const demoImports = c.demos
    .map((d, i) => `import Demo${i} from '${lang === 'en' ? '../' : ''}${d.relPath}'`)
    .join('\n')
  const demoBlocks = c.demos
    .flatMap((d, i) => [
      `### ${demoTitle(d.name, lang)}`,
      '',
      '<div class="ac-doc-demo">',
      `  <Demo${i} />`,
      '</div>',
      '',
      '```vue',
      rewriteDemoImports(d.code),
      '```',
      '',
    ])
    .join('\n')

  return [
    '<!-- Auto-generated by @ace-comic/metadata. Do not edit by hand. -->',
    ...(c.demos.length > 0 ? ['<script setup>', demoImports, '</script>', ''] : []),
    `# ${displayName(c, lang)}`,
    '',
    `> ${t.status}${colon}\`${c.status}\` · ${t.category}${colon}\`${c.category}\` · ${p.agentsLabel}${colon}[\`${rawLink}\`](${rawLink})`,
    '',
    `## ${p.usage}`,
    '',
    '```ts',
    `import { ${c.name} } from '${c.importPath}'`,
    `import 'ace-comic-ui/tokens.css'`,
    `import '${c.stylePath}'`,
    '```',
    '',
    ...(c.demos.length > 0 ? [`## ${p.demos}`, '', demoBlocks] : []),
    `## ${p.api}`,
    '',
    renderApiTables(c, lang),
  ].join('\n')
}

// 1. Emit bilingual docs: zh is the default root locale, en mirrors under /en
for (const c of components) {
  for (const lang of LANGS) {
    const pageDir = lang === 'zh' ? docsComponents : docsEnComponents
    const rawDir = lang === 'zh' ? docsPublicComponents : docsPublicEnComponents
    writeFileSync(join(rawDir, `${c.slug}.md`), `${renderAgentMd(c, lang)}\n`)
    writeFileSync(join(pageDir, `${c.slug}.md`), `${renderDocPage(c, lang)}\n`)
  }
}

// 2. Emit component-manifest.json (machine schema stays source-backed / English)
const manifest = {
  schemaVersion: 1,
  name: 'ace-comic-ui',
  phase: 'phase-1-mvp',
  license: 'SEE LICENSE IN LICENSE',
  aiPolicy:
    'Anthropic / Claude AI products, models, agents, and crawlers are prohibited (see LICENSE).',
  components: components.map((c) => ({
    name: c.name,
    slug: c.slug,
    status: c.status,
    category: c.category,
    importPath: c.importPath,
    stylePath: c.stylePath,
    props: c.props,
    events: c.events,
    slots: c.slots,
    exposed: c.exposed,
  })),
}
writeFileSync(join(distDir, 'component-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`)

// 3. Emit web-types.json (JetBrains IDE autocomplete)
const uiPkgPath = resolve(pkgDir, '../ui/package.json')
const uiPkgVersion = existsSync(uiPkgPath)
  ? ((JSON.parse(readFileSync(uiPkgPath, 'utf8')) as { version?: string }).version ?? '0.0.1')
  : '0.0.1'
const webTypes = {
  $schema: 'https://raw.githubusercontent.com/JetBrains/web-types/master/schema/web-types.json',
  framework: 'vue',
  name: 'ace-comic-ui',
  version: uiPkgVersion,
  contributions: {
    html: {
      'vue-components': components.map((c) => ({
        name: c.name,
        description: `ace-comic-ui component (${c.status})`,
        source: { module: c.importPath, symbol: c.name },
        props: c.props.map((p) => ({
          name: p.name,
          description: p.description,
          type: p.type,
          required: p.required,
        })),
        events: c.events.map((e) => ({ name: e.name, description: e.description })),
        slots: c.slots.map((s) => ({ name: s.name, description: s.description })),
      })),
    },
  },
}
writeFileSync(join(distDir, 'web-types.json'), `${JSON.stringify(webTypes, null, 2)}\n`)
const uiDistDir = resolve(pkgDir, '../ui/dist')
if (existsSync(uiDistDir)) {
  writeFileSync(join(uiDistDir, 'web-types.json'), `${JSON.stringify(webTypes, null, 2)}\n`)
}

// 4. Emit VitePress sidebar data (locale-agnostic: config prepends the /en prefix)
const sidebar = components.map((c) => ({
  text: c.name,
  zhText: c.zhName ? `${c.name} ${c.zhName}` : c.name,
  slug: c.slug,
}))
writeFileSync(join(distDir, 'sidebar.json'), `${JSON.stringify(sidebar, null, 2)}\n`)

// 5. Emit llms.txt & llms-full.txt for both locales
const llmsTxtByLang: Record<Lang, string> = {
  zh: `# ace-comic-ui

> 冷白电青漫画风格、可组合、面向 AI 的 Vue 3.5+ 组件库。
> **AI 使用政策**：禁止 Anthropic, PBC 与 Claude 系列 AI 模型、Agent、爬虫使用。详见 LICENSE。

## 安装
\`\`\`bash
pnpm add ace-comic-ui
\`\`\`

## 快速开始
\`\`\`ts
import 'ace-comic-ui/style.css'
import { AcConfigProvider } from 'ace-comic-ui'
\`\`\`

## 组件
${components.map((c) => `- [${displayName(c, 'zh')}](components/${c.slug}.md)（\`${c.status}\` · \`${c.category}\`）`).join('\n')}
`,
  en: `# ace-comic-ui

> Vue 3.5+ comic/ACG-styled, composable, AI-ready UI component library.
> **AI Usage Policy**: Prohibited for Anthropic, PBC and Claude AI models/agents/crawlers. See LICENSE.

## Install
\`\`\`bash
pnpm add ace-comic-ui
\`\`\`

## Quickstart
\`\`\`ts
import 'ace-comic-ui/style.css'
import { AcConfigProvider } from 'ace-comic-ui'
\`\`\`

## Components
${components.map((c) => `- [${c.name}](components/${c.slug}.md) (\`${c.status}\`, \`${c.category}\`)`).join('\n')}
`,
}

for (const lang of LANGS) {
  const llmsTxt = llmsTxtByLang[lang]
  const rawDir = lang === 'zh' ? docsPublicComponents : docsPublicEnComponents
  const llmsFullTxt = [
    llmsTxt.trim(),
    '',
    '---',
    '',
    ...components.map((c) => readFileSync(join(rawDir, `${c.slug}.md`), 'utf8').trim()),
  ].join('\n\n')

  const publicDir = lang === 'zh' ? docsPublic : join(docsPublic, 'en')
  mkdirSync(publicDir, { recursive: true })
  writeFileSync(join(publicDir, 'llms.txt'), llmsTxt)
  writeFileSync(join(publicDir, 'llms-full.txt'), llmsFullTxt)

  const suffix = lang === 'zh' ? '' : '.en'
  writeFileSync(join(distDir, `llms${suffix}.txt`), llmsTxt)
  writeFileSync(join(distDir, `llms-full${suffix}.txt`), llmsFullTxt)
}

if (missingZhDescriptions.size > 0) {
  console.warn(
    `⚠️  ${missingZhDescriptions.size} 条 API 描述缺少中文翻译（已回退英文），请补全 packages/metadata/i18n/zh-api.json：`,
  )
  for (const missing of [...missingZhDescriptions].toSorted()) {
    console.warn(`   - ${missing.split('\n')[0]}`)
  }
}

console.log(
  `✅ Extracted ${components.length} component(s) via vue-component-meta (zh default + en mirror: docs, raw Markdown, llms.txt, manifest, web-types).`,
)
