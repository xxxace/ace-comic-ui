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

const cssFiles = findComponentCss(srcDir)
const combinedParts = ['@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;']

for (const item of cssFiles) {
  const raw = readFileSync(item.path)
  const compiled = transform({
    filename: `${item.slug}.css`,
    code: raw,
    minify: true,
  })
  const outDir = join(distDir, item.slug)
  mkdirSync(outDir, { recursive: true })
  writeFileSync(join(outDir, 'style.css'), compiled.code)
  combinedParts.push(new TextDecoder().decode(raw).trim())
}

const combined = transform({
  filename: 'style.css',
  code: Buffer.from(combinedParts.join('\n\n'), 'utf8'),
  minify: true,
})
mkdirSync(distDir, { recursive: true })
writeFileSync(join(distDir, 'style.css'), combined.code)
console.log(`✅ Compiled ${cssFiles.length} component stylesheet(s) via LightningCSS.`)
