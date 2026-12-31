import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const PACKAGES_DIR = join(ROOT, 'packages')

/**
 * Allowed internal workspace dependency DAG (ADR-0001..0004).
 * Keys may only depend on packages listed in their array.
 */
const ALLOWED_DEPS: Record<string, string[]> = {
  '@ace-comic/tokens': [],
  '@ace-comic/hooks': [],
  '@ace-comic/motion': ['@ace-comic/tokens'],
  '@ace-comic/icons': ['@ace-comic/tokens', '@ace-comic/hooks'],
  '@ace-comic/components': [
    '@ace-comic/tokens',
    '@ace-comic/hooks',
    '@ace-comic/motion',
    '@ace-comic/icons',
  ],
  '@ace-comic/resolver': [],
  '@ace-comic/ui': [
    '@ace-comic/tokens',
    '@ace-comic/hooks',
    '@ace-comic/motion',
    '@ace-comic/icons',
    '@ace-comic/components',
    '@ace-comic/resolver',
  ],
  '@ace-comic/metadata': ['@ace-comic/tokens'],
  '@ace-comic/registry': ['@ace-comic/tokens'],
  '@ace-comic/cli': ['@ace-comic/registry'],
  '@ace-comic/agent-skills': [],
}

interface PkgJson {
  name?: string
  license?: string
  private?: boolean
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  exports?: Record<string, unknown>
  sideEffects?: boolean | string[]
}

const errors: string[] = []

function walkFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir)) {
    if (entry === 'node_modules' || entry === 'dist') continue
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) walkFiles(full, out)
    else out.push(full)
  }
  return out
}

const toPascal = (slug: string): string =>
  slug
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('')

// 1. Check DAG, license field, and forbidden Anthropic/Claude files
if (existsSync(join(ROOT, 'CLAUDE.md'))) {
  errors.push('Forbidden file detected: CLAUDE.md (violates ADR-0005 / AI usage policy).')
}

for (const dirName of readdirSync(PACKAGES_DIR)) {
  const pkgPath = join(PACKAGES_DIR, dirName, 'package.json')
  if (!existsSync(pkgPath)) continue
  const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as PkgJson
  const name = pkg.name ?? dirName

  if (pkg.license !== 'SEE LICENSE IN LICENSE') {
    errors.push(
      `[${name}] license must be "SEE LICENSE IN LICENSE" per ADR-0005 (found: ${String(pkg.license)}).`,
    )
  }

  const allowed = ALLOWED_DEPS[name]
  if (!allowed) {
    errors.push(`[${name}] missing from ALLOWED_DEPS DAG table in scripts/check-repo.ts.`)
    continue
  }

  const allInternal = new Set<string>()
  for (const group of [pkg.dependencies, pkg.peerDependencies, pkg.devDependencies]) {
    for (const dep of Object.keys(group ?? {})) {
      if (dep.startsWith('@ace-comic/')) allInternal.add(dep)
    }
  }
  for (const dep of allInternal) {
    if (!allowed.includes(dep)) {
      errors.push(`[${name}] disallowed workspace dependency: ${dep} (violates DAG).`)
    }
  }
}

// 2. Check component CSS rules: no raw hex colors, no !important, no box-shadow transitions, @layer required
const componentsSrc = join(PACKAGES_DIR, 'components', 'src')
for (const file of walkFiles(componentsSrc)) {
  if (!file.endsWith('.css')) continue
  const rel = relative(ROOT, file)
  const text = readFileSync(file, 'utf8')
  const stripped = text.replace(/\/\*[\s\S]*?\*\//g, '')

  if (!stripped.includes('@layer ac.components')) {
    errors.push(`[${rel}] component CSS must be wrapped in @layer ac.components.`)
  }
  if (/!important\b/.test(stripped)) {
    errors.push(`[${rel}] !important is forbidden in component CSS (ADR-0002).`)
  }
  if (/transition(?:-property)?\s*:[^;]*\bbox-shadow\b/.test(stripped)) {
    errors.push(
      `[${rel}] animating box-shadow via transition is forbidden (animate transform/opacity instead).`,
    )
  }
  for (const kfMatch of stripped.matchAll(/@keyframes\s+[^{]+\{([\s\S]*?\})\s*\}/g)) {
    if (/\bbox-shadow\s*:/.test(kfMatch[1] ?? '')) {
      errors.push(`[${rel}] animating box-shadow inside @keyframes is forbidden.`)
    }
  }
  if (/(feTurbulence|feDisplacementMap|feGaussianBlur|backdrop-filter)/.test(stripped)) {
    errors.push(`[${rel}] heavy SVG/CSS filters are forbidden in component styles (ADR-0007).`)
  }
  const hexMatch = stripped.match(/#[0-9a-fA-F]{3,8}\b/g)
  if (hexMatch) {
    errors.push(
      `[${rel}] raw hex color(s) found (${hexMatch.join(', ')}). Use --ac-* CSS variables instead.`,
    )
  }
}

// 3. Check component Vue SFCs & TS entries: no <style src=...>, no lang="scss"/"less", no JS CSS imports
for (const file of walkFiles(componentsSrc)) {
  if (file.endsWith('.ts') && !file.endsWith('.test.ts')) {
    const rel = relative(ROOT, file)
    const text = readFileSync(file, 'utf8')
    if (/^\s*import\s+['"][^'"]+\.css['"]/m.test(text)) {
      errors.push(
        `[${rel}] do not import .css inside component TS entries (build-css.mjs emits dist/<slug>/style.css separately).`,
      )
    }
  }
  if (!file.endsWith('.vue')) continue
  const rel = relative(ROOT, file)
  const text = readFileSync(file, 'utf8')
  if (/<style[^>]*\bsrc\s*=/.test(text)) {
    errors.push(`[${rel}] <style src="..."> is forbidden (tsdown + LightningCSS pitfall).`)
  }
  if (/<style[^>]*\blang\s*=\s*["'](scss|sass|less)["']/.test(text)) {
    errors.push(`[${rel}] Sass/Less style blocks are forbidden (ADR-0002).`)
  }
}

// 4. Verify export parity across components, ui, volar, and resolver
const componentsPkg = JSON.parse(
  readFileSync(join(PACKAGES_DIR, 'components', 'package.json'), 'utf8'),
) as PkgJson
const uiPkg = JSON.parse(readFileSync(join(PACKAGES_DIR, 'ui', 'package.json'), 'utf8')) as PkgJson
const componentsIndex = readFileSync(join(componentsSrc, 'index.ts'), 'utf8')
const componentsTsdown = readFileSync(join(PACKAGES_DIR, 'components', 'tsdown.config.ts'), 'utf8')
const uiIndex = readFileSync(join(PACKAGES_DIR, 'ui', 'src', 'index.ts'), 'utf8')
const uiVolar = readFileSync(join(PACKAGES_DIR, 'ui', 'volar.d.ts'), 'utf8')
const resolverSrc = readFileSync(join(PACKAGES_DIR, 'resolver', 'src', 'index.ts'), 'utf8')

const componentSlugs = readdirSync(componentsSrc)
  .filter((entry) => entry !== '_internal' && statSync(join(componentsSrc, entry)).isDirectory())
  .toSorted()

for (const slug of componentSlugs) {
  const name = `Ac${toPascal(slug)}`
  if (!componentsIndex.includes(`./${slug}`)) {
    errors.push(`[parity] packages/components/src/index.ts missing export from './${slug}'.`)
  }
  if (!componentsPkg.exports?.[`./${slug}`]) {
    errors.push(`[parity] packages/components/package.json missing export './${slug}'.`)
  }
  if (!componentsPkg.exports?.[`./${slug}/style.css`]) {
    errors.push(`[parity] packages/components/package.json missing export './${slug}/style.css'.`)
  }
  if (!componentsTsdown.includes(`'${slug}/index'`)) {
    errors.push(`[parity] packages/components/tsdown.config.ts missing entry '${slug}/index'.`)
  }
  if (!uiPkg.exports?.[`./${slug}/style.css`]) {
    errors.push(`[parity] packages/ui/package.json missing export './${slug}/style.css'.`)
  }
  if (!uiIndex.includes(name)) {
    errors.push(`[parity] packages/ui/src/index.ts missing registration for ${name}.`)
  }
  if (!uiVolar.includes(`${name}:`)) {
    errors.push(`[parity] packages/ui/volar.d.ts missing GlobalComponents entry for ${name}.`)
  }
  if (!resolverSrc.includes(`${name}: '${slug}'`)) {
    errors.push(`[parity] packages/resolver/src/index.ts missing mapping ${name}: '${slug}'.`)
  }
}

// 5. Verify @ace-comic/motion durations stay synced with base.tokens.json
const baseTokens = JSON.parse(
  readFileSync(join(PACKAGES_DIR, 'tokens', 'src', 'primitive', 'base.tokens.json'), 'utf8'),
) as { ac: { motion: { duration: Record<string, { $value?: string } | string> } } }
const motionSrc = readFileSync(join(PACKAGES_DIR, 'motion', 'src', 'index.ts'), 'utf8')
for (const [key, entry] of Object.entries(baseTokens.ac.motion.duration)) {
  if (key === '$type' || typeof entry === 'string' || !entry.$value) continue
  const ms = Number.parseInt(entry.$value, 10)
  const quoted = key.includes('-') ? `'${key}': ${ms}` : `${key}: ${ms}`
  if (!motionSrc.includes(quoted)) {
    errors.push(
      `[motion-sync] packages/motion/src/index.ts missing or out-of-sync duration token: ${quoted}.`,
    )
  }
}

// 6. Docs i18n parity: zh is the default language (SPEC.md), English mirrors live in SPEC.en.md
const cjkRe = /[\u4e00-\u9fff]/
for (const slug of componentSlugs) {
  const dir = join(componentsSrc, slug)
  const zhPath = join(dir, 'SPEC.md')
  const enPath = join(dir, 'SPEC.en.md')
  if (!existsSync(zhPath)) {
    errors.push(`[docs-i18n] ${slug}: missing SPEC.md (zh default).`)
  } else if (!cjkRe.test(readFileSync(zhPath, 'utf8'))) {
    errors.push(`[docs-i18n] ${slug}: SPEC.md contains no Chinese text.`)
  }
  if (!existsSync(enPath)) {
    errors.push(`[docs-i18n] ${slug}: missing SPEC.en.md (English mirror).`)
  }
}

const zhComponentsPath = join(PACKAGES_DIR, 'metadata', 'i18n', 'zh-components.json')
if (!existsSync(zhComponentsPath)) {
  errors.push('[docs-i18n] packages/metadata/i18n/zh-components.json is missing.')
} else {
  const zhNames = JSON.parse(readFileSync(zhComponentsPath, 'utf8')) as Record<string, string>
  for (const slug of componentSlugs) {
    if (!zhNames[slug] || !cjkRe.test(zhNames[slug])) {
      errors.push(`[docs-i18n] zh-components.json missing Chinese display name for ${slug}.`)
    }
  }
}

const zhApiPath = join(PACKAGES_DIR, 'metadata', 'i18n', 'zh-api.json')
const manifestPath = join(PACKAGES_DIR, 'metadata', 'dist', 'component-manifest.json')
if (!existsSync(zhApiPath)) {
  errors.push('[docs-i18n] packages/metadata/i18n/zh-api.json is missing.')
} else if (existsSync(manifestPath)) {
  const zhApi = JSON.parse(readFileSync(zhApiPath, 'utf8')) as Record<string, string>
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
    components: Array<{
      name: string
      props: Array<{ name: string; description: string }>
      exposed: Array<{ name: string; description: string }>
    }>
  }
  const missing = new Set<string>()
  for (const c of manifest.components) {
    for (const item of [...c.props, ...c.exposed]) {
      if (item.description && !zhApi[item.description]) missing.add(`${c.name}.${item.name}`)
    }
  }
  if (missing.size > 0) {
    errors.push(
      `[docs-i18n] zh-api.json missing ${missing.size} description(s): ${[...missing].toSorted().join(', ')}`,
    )
  }
}

if (errors.length > 0) {
  console.error('\n❌ Repository architecture check failed:\n')
  for (const err of errors) console.error(`  - ${err}`)
  console.error('')
  process.exit(1)
}

console.log(
  `✅ Repository architecture checks passed (DAG, license policy, CSS layers, SFC rules, export parity for ${componentSlugs.length} component(s)).`,
)
