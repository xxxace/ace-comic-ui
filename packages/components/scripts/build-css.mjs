import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { transform } from 'lightningcss'

const pkgDir = resolve(import.meta.dirname, '..')
const srcDir = join(pkgDir, 'src')
const distDir = join(pkgDir, 'dist')

function findComponentCss(dir) {
  const result = []
  for (const entry of readdirSync(dir)) {
    if (entry === '_internal' || entry === 'demos') continue
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      const cssFile = join(full, `${entry}.css`)
      try {
        if (statSync(cssFile).isFile()) {
          result.push({ slug: entry, path: cssFile })
        }
      } catch {
        // Component directory without dedicated CSS file
      }
    }
  }
  return result.toSorted((a, b) => a.slug.localeCompare(b.slug))
}

const sharedFxCssPath = join(srcDir, '_internal', 'comic-fx', 'comic-fx.css')
const hasSharedFxCss = (() => {
  try {
    return statSync(sharedFxCssPath).isFile()
  } catch {
    return false
  }
})()
const sharedFxRaw = hasSharedFxCss ? readFileSync(sharedFxCssPath, 'utf8').trim() : ''

function componentUsesSharedFx(slug) {
  const dir = join(srcDir, slug)
  for (const entry of readdirSync(dir)) {
    if (!entry.endsWith('.vue') && !entry.endsWith('.ts')) continue
    if (entry.endsWith('.test.ts')) continue
    const text = readFileSync(join(dir, entry), 'utf8')
    if (text.includes('_internal/comic-fx')) return true
  }
  return false
}

const cssFiles = findComponentCss(srcDir)
const combinedParts = ['@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;']
if (sharedFxRaw) combinedParts.push(sharedFxRaw)

let sharedFxConsumers = 0
for (const item of cssFiles) {
  const rawText = readFileSync(item.path, 'utf8').trim()
  const needsFx = Boolean(sharedFxRaw) && componentUsesSharedFx(item.slug)
  if (needsFx) sharedFxConsumers += 1
  const perComponentCode = needsFx
    ? `@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;\n\n${sharedFxRaw}\n\n${rawText}`
    : rawText
  const compiled = transform({
    filename: `${item.slug}.css`,
    code: Buffer.from(perComponentCode, 'utf8'),
    minify: true,
  })
  const outDir = join(distDir, item.slug)
  mkdirSync(outDir, { recursive: true })
  writeFileSync(join(outDir, 'style.css'), compiled.code)
  combinedParts.push(rawText)
}

const combined = transform({
  filename: 'style.css',
  code: Buffer.from(combinedParts.join('\n\n'), 'utf8'),
  minify: true,
})
mkdirSync(distDir, { recursive: true })
writeFileSync(join(distDir, 'style.css'), combined.code)
console.log(
  `✅ Compiled ${cssFiles.length} component stylesheet(s) via LightningCSS (${sharedFxConsumers} with shared comic-fx).`,
)
