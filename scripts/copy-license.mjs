import { copyFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT_LICENSE = resolve(import.meta.dirname, '..', 'LICENSE')
const targetLicense = join(process.cwd(), 'LICENSE')

if (!existsSync(ROOT_LICENSE)) {
  console.error(`Root LICENSE not found at ${ROOT_LICENSE}`)
  process.exit(1)
}

copyFileSync(ROOT_LICENSE, targetLicense)
