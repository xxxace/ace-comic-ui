import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const pkgDir = resolve(import.meta.dirname, '..')
const distDir = join(pkgDir, 'dist')
mkdirSync(distDir, { recursive: true })

const registryIndex = {
  schemaVersion: 1,
  name: '@ace-comic/registry',
  phase: 'phase-0-skeleton',
  note: 'Self-contained source rewrite pipeline lands in Phase 2 (ADR-0004).',
  items: [],
}

writeFileSync(join(distDir, 'index.json'), `${JSON.stringify(registryIndex, null, 2)}\n`)
console.log('✅ Built @ace-comic/registry placeholder index.')
