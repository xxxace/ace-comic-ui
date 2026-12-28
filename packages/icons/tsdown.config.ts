import { defineConfig } from 'tsdown'
import { copyFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'

export default defineConfig({
  entry: ['./src/index.ts'],
  format: ['esm'],
  platform: 'neutral',
  clean: true,
  dts: true,
  deps: {
    neverBundle: ['vue', '@ace-comic/hooks', '@ace-comic/tokens'],
  },
  onSuccess() {
    mkdirSync('dist', { recursive: true })
    copyFileSync(join('src', 'icon.css'), join('dist', 'style.css'))
  },
})
