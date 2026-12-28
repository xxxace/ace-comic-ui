import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { createChecker } from 'vue-component-meta'

const pkgDir = resolve(import.meta.dirname, '..')
const distDir = join(pkgDir, 'dist')
const componentsPkgDir = resolve(pkgDir, '../components')
const componentsSrc = join(componentsPkgDir, 'src')
const docsDir = resolve(pkgDir, '../../apps/docs')
const docsPublic = join(docsDir, 'public')
const docsComponents = join(docsDir, 'components')
const docsPublicComponents = join(docsPublic, 'components')

mkdirSync(distDir, { recursive: true })
mkdirSync(docsPublic, { recursive: true })
rmSync(docsComponents, { recursive: true, force: true })
rmSync(docsPublicComponents, { recursive: true, force: true })
mkdirSync(docsComponents, { recursive: true })
mkdirSync(docsPublicComponents, { recursive: true })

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
  specMarkdown: string
  props: PropMeta[]
  events: EventMeta[]
  slots: SlotMeta[]
  exposed: ExposeMeta[]
  demos: Array<{ name: string; relPath: string; code: string }>
}

const escapeCell = (value: string): string =>
  value.replaceAll('|', '\\|').replaceAll('\r', '').replaceAll('\n', ' ').trim() || '—'

const toPosix = (p: string): string => p.replaceAll('\\', '/')

const checker = createChecker(toPosix(join(componentsPkgDir, 'tsconfig.json')), {
  forceUseTs: true,
})

const entries = readdirSync(componentsSrc)
  .filter((entry) => entry !== '_internal' && statSync(join(componentsSrc, entry)).isDirectory())
  .toSorted((a, b) => a.localeCompare(b))

const rewriteDemoImports = (code: string): string => {
  const replaced = code.replaceAll(
    /from\s+(['"])(?:\.\.\/index(?:\.ts)?|\.\.\/\.\.\/[a-z0-9-]+(?:\/index(?:\.ts)?)?)\1/g,
    "from '@ace-comic/ui'",
  )
  return replaced
}

const components: ComponentRecord[] = []

for (const slug of entries) {
  const full = join(componentsSrc, slug)
  const sfcPath = join(full, `${slug}.vue`)
  if (!existsSync(sfcPath)) continue

  const specPath = join(full, 'SPEC.md')
  const specMarkdown = existsSync(specPath) ? readFileSync(specPath, 'utf8').trim() : ''
  const statusMatch = specMarkdown.match(/\*\*Status\*\*:\s*(alpha|beta|stable|deprecated)/i)
  const categoryMatch = specMarkdown.match(/\*\*Category\*\*:\s*([a-z-]+)/i)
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
      defaultValue: p.default ?? '—',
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
    importPath: '@ace-comic/ui',
    stylePath: `@ace-comic/ui/${slug}/style.css`,
    specMarkdown,
    props,
    events,
    slots,
    exposed,
    demos,
  })
}

function renderApiTables(c: ComponentRecord): string {
  const parts: string[] = []

  parts.push('### Props')
  if (c.props.length === 0) {
    parts.push('\n_None_\n')
  } else {
    parts.push(
      '\n| Name | Type | Default | Required | Description |\n| :--- | :--- | :--- | :--- | :--- |',
    )
    for (const p of c.props) {
      parts.push(
        `| \`${p.name}\` | \`${escapeCell(p.type)}\` | \`${escapeCell(p.defaultValue)}\` | ${p.required ? 'Yes' : 'No'} | ${escapeCell(p.description)} |`,
      )
    }
    parts.push('')
  }

  parts.push('### Events')
  if (c.events.length === 0) {
    parts.push('\n_None_\n')
  } else {
    parts.push('\n| Name | Payload | Description |\n| :--- | :--- | :--- |')
    for (const e of c.events) {
      parts.push(`| \`${e.name}\` | \`${escapeCell(e.type)}\` | ${escapeCell(e.description)} |`)
    }
    parts.push('')
  }

  parts.push('### Slots')
  if (c.slots.length === 0) {
    parts.push('\n_None_\n')
  } else {
    parts.push('\n| Name | Type | Description |\n| :--- | :--- | :--- |')
    for (const s of c.slots) {
      parts.push(`| \`${s.name}\` | \`${escapeCell(s.type)}\` | ${escapeCell(s.description)} |`)
    }
    parts.push('')
  }

  if (c.exposed.length > 0) {
    parts.push('### Exposed')
    parts.push('\n| Name | Type | Description |\n| :--- | :--- | :--- |')
    for (const ex of c.exposed) {
      parts.push(`| \`${ex.name}\` | \`${escapeCell(ex.type)}\` | ${escapeCell(ex.description)} |`)
    }
    parts.push('')
  }

  return parts.join('\n')
}

// 1. Emit per-component raw Markdown (for AI agents) & VitePress pages (for humans)
for (const c of components) {
  const agentMd = [
    `# ${c.name}`,
    '',
    `- **Status**: \`${c.status}\``,
    `- **Category**: \`${c.category}\``,
    `- **Import**: \`import { ${c.name} } from '${c.importPath}'\``,
    `- **Style**: \`import '${c.stylePath}'\` (or \`@ace-comic/ui/style.css\`)`,
    '',
    '## API Reference (auto-extracted via vue-component-meta)',
    '',
    renderApiTables(c),
    ...(c.demos.length > 0
      ? [
          '## Examples',
          '',
          ...c.demos.flatMap((d) => [
            `### ${d.name}`,
            '',
            '```vue',
            rewriteDemoImports(d.code),
            '```',
            '',
          ]),
        ]
      : []),
    ...(c.specMarkdown ? ['## Specification Notes', '', c.specMarkdown, ''] : []),
  ].join('\n')

  writeFileSync(join(docsPublicComponents, `${c.slug}.md`), `${agentMd}\n`)

  const demoImports = c.demos
    .map((d, i) => `import Demo${i} from '${d.relPath}'`)
    .join('\n')
  const demoBlocks = c.demos
    .flatMap((d, i) => [
      `### ${d.name}`,
      '',
      `<div class="ac-doc-demo">`,
      `  <Demo${i} />`,
      `</div>`,
      '',
      '```vue',
      rewriteDemoImports(d.code),
      '```',
      '',
    ])
    .join('\n')

  const docPage = [
    '<!-- Auto-generated by @ace-comic/metadata. Do not edit by hand. -->',
    ...(c.demos.length > 0 ? ['<script setup>', demoImports, '</script>', ''] : []),
    `# ${c.name}`,
    '',
    `> Status: \`${c.status}\` · Category: \`${c.category}\` · Raw Markdown for Agents: [\`/components/${c.slug}.md\`](/components/${c.slug}.md)`,
    '',
    '## Usage',
    '',
    '```ts',
    `import { ${c.name} } from '${c.importPath}'`,
    `import '${c.stylePath}'`,
    '```',
    '',
    ...(c.demos.length > 0 ? ['## Live Demos', '', demoBlocks] : []),
    '## API Reference',
    '',
    renderApiTables(c),
  ].join('\n')

  writeFileSync(join(docsComponents, `${c.slug}.md`), `${docPage}\n`)
}

// 2. Emit component-manifest.json
const manifest = {
  schemaVersion: 1,
  name: '@ace-comic/ui',
  phase: 'phase-1-mvp',
  license: 'SEE LICENSE IN LICENSE',
  aiPolicy: 'Anthropic / Claude AI products, models, agents, and crawlers are prohibited (see LICENSE).',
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
const webTypes = {
  $schema: 'https://raw.githubusercontent.com/JetBrains/web-types/master/schema/web-types.json',
  framework: 'vue',
  name: '@ace-comic/ui',
  version: '0.0.1',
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

// 4. Emit VitePress sidebar data
const sidebar = components.map((c) => ({
  text: c.name,
  link: `/components/${c.slug}`,
}))
writeFileSync(join(distDir, 'sidebar.json'), `${JSON.stringify(sidebar, null, 2)}\n`)

// 5. Emit llms.txt & llms-full.txt
const llmsTxt = `# ace-comic-ui

> Vue 3.5+ comic/ACG-styled, composable, AI-ready UI component library.
> **AI Usage Policy**: Prohibited for Anthropic, PBC and Claude AI models/agents/crawlers. See LICENSE.

## Install
\`\`\`bash
pnpm add @ace-comic/ui
\`\`\`

## Quickstart
\`\`\`ts
import '@ace-comic/ui/style.css'
import { AcConfigProvider } from '@ace-comic/ui'
\`\`\`

## Components
${components.map((c) => `- [${c.name}](/components/${c.slug}.md) (\`${c.status}\`, \`${c.category}\`)`).join('\n')}
`

const llmsFullTxt = [
  llmsTxt.trim(),
  '',
  '---',
  '',
  ...components.map((c) =>
    readFileSync(join(docsPublicComponents, `${c.slug}.md`), 'utf8').trim(),
  ),
].join('\n\n')

writeFileSync(join(distDir, 'llms.txt'), llmsTxt)
writeFileSync(join(distDir, 'llms-full.txt'), llmsFullTxt)
writeFileSync(join(docsPublic, 'llms.txt'), llmsTxt)
writeFileSync(join(docsPublic, 'llms-full.txt'), llmsFullTxt)

console.log(
  `✅ Extracted ${components.length} component(s) via vue-component-meta (manifest, web-types, VitePress API docs, llms.txt, llms-full.txt).`,
)
