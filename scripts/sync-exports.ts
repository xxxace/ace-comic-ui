import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const COMPONENTS_DIR = join(ROOT, 'packages', 'components')
const COMPONENTS_SRC = join(COMPONENTS_DIR, 'src')
const UI_DIR = join(ROOT, 'packages', 'ui')
const RESOLVER_DIR = join(ROOT, 'packages', 'resolver')

interface ComponentEntry {
  slug: string
  runtimeExports: string[]
  componentExports: string[]
  typeExports: string[]
}

function parseNamedBlock(source: string, pattern: RegExp): string[] {
  const names: string[] = []
  for (const match of source.matchAll(pattern)) {
    const body = match[1] ?? ''
    for (const part of body.split(',')) {
      const cleaned = part.trim()
      if (!cleaned) continue
      const aliasMatch = cleaned.match(/\bas\s+([A-Za-z0-9_]+)$/)
      const token = aliasMatch?.[1] ?? cleaned.split(/\s+/)[0]
      if (token) names.push(token)
    }
  }
  return [...new Set(names)]
}

const slugs = readdirSync(COMPONENTS_SRC)
  .filter((entry) => entry !== '_internal' && statSync(join(COMPONENTS_SRC, entry)).isDirectory())
  .filter((entry) => existsSync(join(COMPONENTS_SRC, entry, 'index.ts')))
  .toSorted((a, b) => a.localeCompare(b))

const entries: ComponentEntry[] = slugs.map((slug) => {
  const src = readFileSync(join(COMPONENTS_SRC, slug, 'index.ts'), 'utf8')
  const runtimeExports = parseNamedBlock(src, /^export\s*\{([^}]+)\}(?!\s*from\s*['"]\.\/[^'"]*types['"])/gm)
  const componentExports = runtimeExports.filter((name) => /^Ac[A-Z]/.test(name))
  const typeExports = parseNamedBlock(src, /^export\s+type\s*\{([^}]+)\}/gm)
  return { slug, runtimeExports, componentExports, typeExports }
})

// 1. packages/components/src/index.ts
const componentsIndexLines = entries.flatMap((e) => {
  const lines = [`export { ${e.runtimeExports.join(', ')} } from './${e.slug}'`]
  if (e.typeExports.length > 0) {
    lines.push(`export type { ${e.typeExports.join(', ')} } from './${e.slug}'`)
  }
  lines.push('')
  return lines
})
writeFileSync(join(COMPONENTS_SRC, 'index.ts'), `${componentsIndexLines.join('\n').trim()}\n`)

// 2. packages/components/package.json
const compPkgPath = join(COMPONENTS_DIR, 'package.json')
const compPkg = JSON.parse(readFileSync(compPkgPath, 'utf8')) as Record<string, unknown>
const compExports: Record<string, unknown> = {
  '.': {
    types: './dist/index.d.ts',
    import: './dist/index.js',
  },
}
for (const e of entries) {
  compExports[`./${e.slug}`] = {
    types: `./dist/${e.slug}/index.d.ts`,
    import: `./dist/${e.slug}/index.js`,
  }
  compExports[`./${e.slug}/style.css`] = `./dist/${e.slug}/style.css`
}
compExports['./style.css'] = './dist/style.css'
compExports['./package.json'] = './package.json'
compPkg.exports = compExports
writeFileSync(compPkgPath, `${JSON.stringify(compPkg, null, 2)}\n`)

// 3. packages/components/tsdown.config.ts
const tsdownEntries = entries.map((e) => `    '${e.slug}/index': './src/${e.slug}/index.ts',`)
writeFileSync(
  join(COMPONENTS_DIR, 'tsdown.config.ts'),
  `import { defineConfig } from 'tsdown'
import Vue from 'unplugin-vue/rolldown'

export default defineConfig({
  entry: {
    index: './src/index.ts',
${tsdownEntries.join('\n')}
  },
  format: ['esm'],
  platform: 'neutral',
  clean: true,
  dts: {
    tsc: {
      vue: true,
    },
  },
  plugins: [
    Vue({
      isProduction: true,
    }),
  ],
  deps: {
    neverBundle: [
      'vue',
      '@ace-comic/hooks',
      '@ace-comic/icons',
      '@ace-comic/motion',
      '@ace-comic/tokens',
      '@floating-ui/vue',
      '@vueuse/core',
      'reka-ui',
    ],
  },
})
`,
)

// 4. packages/ui/src/index.ts
const allComponents = [...new Set(entries.flatMap((e) => e.componentExports))].toSorted((a, b) =>
  a.localeCompare(b),
)
const uiInstallList = ['AcConfigProvider', 'AcIcon', ...allComponents.filter((n) => n !== 'AcConfigProvider')]
writeFileSync(
  join(UI_DIR, 'src', 'index.ts'),
  `import type { App, Plugin } from 'vue'
import {
${allComponents.map((n) => `  ${n},`).join('\n')}
} from '@ace-comic/components'
import { AcIcon } from '@ace-comic/icons'

export * from '@ace-comic/components'
export * from '@ace-comic/hooks'
export * from '@ace-comic/icons'
export * from '@ace-comic/motion'
export type { AcCssToken, AcPresetName } from '@ace-comic/tokens/types'

const components = [
${uiInstallList.map((n) => `  ${n},`).join('\n')}
] as const

export const AceComicUI: Plugin = {
  install(app: App) {
    for (const component of components) {
      if (component.name) {
        app.component(component.name, component)
      }
    }
  },
}

export default AceComicUI
`,
)

// 5. packages/ui/package.json
const uiPkgPath = join(UI_DIR, 'package.json')
const uiPkg = JSON.parse(readFileSync(uiPkgPath, 'utf8')) as Record<string, unknown>
const uiExports: Record<string, unknown> = {
  '.': {
    types: './dist/index.d.ts',
    import: './dist/index.js',
  },
  './resolver': {
    types: './dist/resolver.d.ts',
    import: './dist/resolver.js',
  },
}
for (const e of entries) {
  uiExports[`./${e.slug}/style.css`] = `./dist/${e.slug}/style.css`
}
uiExports['./tokens.css'] = './dist/tokens.css'
uiExports['./reset.css'] = './dist/reset.css'
uiExports['./style.css'] = './dist/style.css'
uiExports['./tailwind.css'] = './dist/tailwind.css'
uiExports['./volar'] = { types: './volar.d.ts' }
uiExports['./web-types.json'] = './dist/web-types.json'
uiExports['./package.json'] = './package.json'
uiPkg.exports = uiExports
writeFileSync(uiPkgPath, `${JSON.stringify(uiPkg, null, 2)}\n`)

// 6. packages/ui/volar.d.ts
writeFileSync(
  join(UI_DIR, 'volar.d.ts'),
  `// Auto-generated by scripts/sync-exports.ts. Do not edit by hand.
import 'vue'
import type {
${allComponents.map((n) => `  ${n},`).join('\n')}
} from '@ace-comic/components'
import type { AcIcon } from '@ace-comic/icons'

declare module 'vue' {
  export interface GlobalComponents {
    AcIcon: typeof AcIcon
${allComponents.map((n) => `    ${n}: typeof ${n}`).join('\n')}
  }
}
`,
)

// 7. packages/resolver/src/index.ts
const resolverMapLines = entries.flatMap((e) =>
  e.componentExports.map((name) => `  ${name}: '${e.slug}',`),
)
writeFileSync(
  join(RESOLVER_DIR, 'src', 'index.ts'),
  `export interface AceComicResolverOptions {
  /** Automatically import component CSS side effects (default: true). */
  importStyle?: boolean
}

export interface ComponentResolveResult {
  name: string
  from: string
  sideEffects?: string | string[]
}

const KNOWN_COMPONENTS: Record<string, string> = {
${resolverMapLines.join('\n')}
}

/**
 * unplugin-vue-components compatible resolver for @ace-comic/ui.
 */
export function AceComicResolver(options: AceComicResolverOptions = {}) {
  const { importStyle = true } = options
  return {
    type: 'component' as const,
    resolve(name: string): ComponentResolveResult | undefined {
      const slug = KNOWN_COMPONENTS[name]
      if (!slug) return undefined
      return {
        name,
        from: '@ace-comic/ui',
        sideEffects: importStyle ? \`@ace-comic/ui/\${slug}/style.css\` : undefined,
      }
    },
  }
}
`,
)

console.log(
  `✅ Synced exports across components, ui, volar, and resolver for ${entries.length} component module(s) (${allComponents.length} Ac* symbols).`,
)
