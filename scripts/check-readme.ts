import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const ZH_PATH = join(ROOT, 'README.md')
const EN_PATH = join(ROOT, 'README.en.md')
const ASSETS_DIR = join(ROOT, '.github', 'assets', 'readme')
const MANIFEST_PATH = join(ROOT, 'packages', 'metadata', 'dist', 'component-manifest.json')

const errors: string[] = []

if (!existsSync(MANIFEST_PATH)) {
  console.error('Missing packages/metadata/dist/component-manifest.json.')
  console.error('Run `pnpm --filter @ace-comic/metadata build` before `pnpm verify:readme`.')
  process.exit(1)
}

if (!existsSync(ZH_PATH)) errors.push('README.md is missing.')
if (!existsSync(EN_PATH)) errors.push('README.en.md is missing.')
if (!existsSync(ASSETS_DIR)) errors.push('.github/assets/readme directory is missing.')

const zh = existsSync(ZH_PATH) ? readFileSync(ZH_PATH, 'utf8') : ''
const en = existsSync(EN_PATH) ? readFileSync(EN_PATH, 'utf8') : ''

interface Manifest {
  components: Array<{ name: string; category: string }>
}

const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')) as Manifest
const totalComponents = manifest.components.length
const categoryCounts = new Map<string, number>()
for (const component of manifest.components) {
  categoryCounts.set(component.category, (categoryCounts.get(component.category) ?? 0) + 1)
}

const escapeRegExp = (value: string): string => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

const headingCount = (text: string, level: 2 | 3): number =>
  text.split('\n').filter((line) => line.startsWith(`${'#'.repeat(level)} `)).length

const fenceLanguages = (text: string, label: string): string[] => {
  const lines = text.split('\n')
  const languages: string[] = []
  let open = false
  let openLang = ''
  for (const line of lines) {
    if (!line.startsWith('```')) continue
    if (!open) {
      open = true
      openLang = line.slice(3).trim()
    } else {
      open = false
      languages.push(openLang)
    }
  }
  if (open) errors.push(`[${label}] unclosed code fence.`)
  if (languages.some((lang) => lang.length === 0)) {
    errors.push(`[${label}] code fence without a language specifier.`)
  }
  return languages
}

const HTML_ATTR_RE = /\b(?:src|srcset)="([^"]+)"/g
const HTML_HREF_RE = /\bhref="([^"]+)"/g
const MD_LINK_RE = /\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g

const collectRelativeRefs = (text: string): string[] => {
  const refs: string[] = []
  const push = (value: string): void => {
    if (/^(?:[a-z]+:|\/\/)/i.test(value) || value.startsWith('#')) return
    refs.push(value.split('#')[0] ?? value)
  }
  for (const match of text.matchAll(HTML_ATTR_RE)) push(match[1] ?? '')
  for (const match of text.matchAll(HTML_HREF_RE)) push(match[1] ?? '')
  for (const match of text.matchAll(MD_LINK_RE)) push(match[1] ?? '')
  return refs.filter((ref) => ref.length > 0)
}

const collectAssetRefs = (text: string): string[] => {
  const refs: string[] = []
  for (const match of text.matchAll(HTML_ATTR_RE)) {
    const value = match[1] ?? ''
    if (/^(?:[a-z]+:|\/\/)/i.test(value) || value.startsWith('#')) continue
    if (!value.startsWith('.github/assets/')) continue
    refs.push(value)
  }
  return refs
}

const zhFences = fenceLanguages(zh, 'README.md')
const enFences = fenceLanguages(en, 'README.en.md')
if (zhFences.length === 0) errors.push('[README.md] expected at least one code block.')

for (const [label, text] of [
  ['README.md', zh],
  ['README.en.md', en],
] as const) {
  if (!text) continue

  if (/\b(?:TODO|TBD)\b|lorem ipsum/i.test(text)) {
    errors.push(`[${label}] contains placeholder text (TODO / TBD / lorem ipsum).`)
  }

  for (const ref of new Set(collectRelativeRefs(text))) {
    if (!existsSync(join(ROOT, ref))) {
      errors.push(`[${label}] broken relative link or asset: ${ref}`)
    }
  }
}

const zhH2 = headingCount(zh, 2)
const enH2 = headingCount(en, 2)
const zhH3 = headingCount(zh, 3)
const enH3 = headingCount(en, 3)
if (zhH2 !== enH2)
  errors.push(`Heading mismatch: README.md has ${zhH2} H2, README.en.md has ${enH2}.`)
if (zhH3 !== enH3)
  errors.push(`Heading mismatch: README.md has ${zhH3} H3, README.en.md has ${enH3}.`)

if (zhFences.join(',') !== enFences.join(',')) {
  errors.push(
    `Code fence sequence mismatch: zh=[${zhFences.join(',')}] en=[${enFences.join(',')}].`,
  )
}

const zhAssets = collectAssetRefs(zh)
const enAssets = collectAssetRefs(en)
if (zhAssets.join(',') !== enAssets.join(',')) {
  errors.push(
    `README image reference order mismatch: zh=[${zhAssets.join(', ')}] en=[${enAssets.join(', ')}].`,
  )
}

if (existsSync(ASSETS_DIR)) {
  const assetFiles = readdirSync(ASSETS_DIR)
    .filter((name) => /\.(?:png|webp|jpe?g|gif)$/i.test(name))
    .map((name) => `.github/assets/readme/${name}`)
  for (const asset of assetFiles) {
    if (!zhAssets.includes(asset)) errors.push(`Asset not referenced by README.md: ${asset}`)
    if (!enAssets.includes(asset)) errors.push(`Asset not referenced by README.en.md: ${asset}`)
  }
  if (assetFiles.length === 0) errors.push('.github/assets/readme contains no image assets.')
}

for (const [label, text] of [
  ['README.md', zh],
  ['README.en.md', en],
] as const) {
  if (!text.includes(`Components-${totalComponents}-`)) {
    errors.push(`[${label}] badge does not advertise ${totalComponents} components.`)
  }
  for (const [category, count] of categoryCounts) {
    const re = new RegExp(`\\|\\s*[^|\\n]*\`${escapeRegExp(category)}\`\\s*\\|\\s*${count}\\s*\\|`)
    if (!re.test(text)) {
      errors.push(`[${label}] component table missing category \`${category}\` (${count}).`)
    }
  }
}

const totalRowPatterns: Array<[string, string, RegExp]> = [
  ['README.md', zh, /\|\s*\*\*合计\*\*\s*\|\s*\*\*(\d+)\*\*\s*\|/],
  ['README.en.md', en, /\|\s*\*\*Total\*\*\s*\|\s*\*\*(\d+)\*\*\s*\|/],
]
for (const [label, text, pattern] of totalRowPatterns) {
  const match = text.match(pattern)
  if (!match || Number(match[1]) !== totalComponents) {
    errors.push(
      `[${label}] total component row must be **${totalComponents}** (found: ${match?.[1] ?? 'none'}).`,
    )
  }
}

const DOCS_URL = 'https://xxxace.github.io/ace-comic-ui/'
for (const [label, text] of [
  ['README.md', zh],
  ['README.en.md', en],
] as const) {
  if (!text.includes(DOCS_URL)) {
    errors.push(`[${label}] missing the live docs URL ${DOCS_URL}.`)
  }
}

if (!zh.includes('[English](./README.en.md)') && !zh.includes('href="./README.en.md"')) {
  errors.push('README.md is missing the language switch to README.en.md.')
}
if (!en.includes('[简体中文](./README.md)') && !en.includes('href="./README.md"')) {
  errors.push('README.en.md is missing the language switch to README.md.')
}

if (errors.length > 0) {
  console.error('\n❌ README check failed:\n')
  for (const error of errors) console.error(`  - ${error}`)
  console.error('')
  process.exit(1)
}

console.log(
  `✅ README checks passed (${zhH2} H2 sections in parity, ${totalComponents} components across ${categoryCounts.size} categories, ${collectAssetRefs(zh).length} asset references).`,
)
