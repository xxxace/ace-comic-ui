import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const pkgDir = resolve(import.meta.dirname, '..')
const distDir = join(pkgDir, 'dist')
const tokensDist = resolve(pkgDir, '../tokens/dist')
const componentsDist = resolve(pkgDir, '../components/dist')
const iconsDist = resolve(pkgDir, '../icons/dist')

mkdirSync(distDir, { recursive: true })
copyFileSync(join(tokensDist, 'tokens.css'), join(distDir, 'tokens.css'))
copyFileSync(join(tokensDist, 'reset.css'), join(distDir, 'reset.css'))
copyFileSync(join(tokensDist, 'tokens.tailwind.css'), join(distDir, 'tailwind.css'))

// Copy per-component CSS assets to `@ace-comic/ui/<slug>/style.css` (aligns with @ace-comic/resolver).
let componentStyleCount = 0
for (const entry of readdirSync(componentsDist)) {
  const full = join(componentsDist, entry)
  if (!statSync(full).isDirectory()) continue
  const cssPath = join(full, 'style.css')
  if (!existsSync(cssPath)) continue
  const targetDir = join(distDir, entry)
  mkdirSync(targetDir, { recursive: true })
  copyFileSync(cssPath, join(targetDir, 'style.css'))
  componentStyleCount += 1
}

const merged = [
  readFileSync(join(tokensDist, 'tokens.css'), 'utf8').trim(),
  readFileSync(join(iconsDist, 'style.css'), 'utf8').trim(),
  readFileSync(join(componentsDist, 'style.css'), 'utf8').trim(),
].join('\n\n')
writeFileSync(join(distDir, 'style.css'), `${merged}\n`)

console.log(
  `✅ Aggregated @ace-comic/ui CSS assets (tokens.css, style.css, tailwind.css, ${componentStyleCount} component style entry/entries).`,
)
