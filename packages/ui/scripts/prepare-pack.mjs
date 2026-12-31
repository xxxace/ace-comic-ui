import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

const pkgDir = resolve(import.meta.dirname, '..')
const rootDir = resolve(pkgDir, '../..')
const distDir = join(pkgDir, 'dist')

const rootLicense = join(rootDir, 'LICENSE')
if (!existsSync(rootLicense)) {
  console.error(`Root LICENSE not found at ${rootLicense}`)
  process.exit(1)
}
copyFileSync(rootLicense, join(pkgDir, 'LICENSE'))

// Bundle JetBrains web-types.json if @ace-comic/metadata has been built.
const webTypesSrc = join(rootDir, 'packages', 'metadata', 'dist', 'web-types.json')
if (existsSync(webTypesSrc)) {
  mkdirSync(distDir, { recursive: true })
  copyFileSync(webTypesSrc, join(distDir, 'web-types.json'))
}
