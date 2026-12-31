import { readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

const repoRoot = resolve(import.meta.dirname, '../..')
const pkg = (name: string) => resolve(repoRoot, 'packages', name)
const toPosix = (p: string) => p.replaceAll('\\', '/')

const VIRTUAL_STYLE_ID = 'virtual:ace-comic-dev-style.css'
const RESOLVED_VIRTUAL_STYLE_ID = `\0${VIRTUAL_STYLE_ID}`

function collectComponentCssImports(): string[] {
  const srcDir = join(pkg('components'), 'src')
  const imports = [
    toPosix(join(pkg('tokens'), 'dist/tokens.css')),
    toPosix(join(pkg('icons'), 'src/icon.css')),
  ]
  const sharedFxCss = join(srcDir, '_internal/comic-fx/comic-fx.css')
  try {
    if (statSync(sharedFxCss).isFile()) imports.push(toPosix(sharedFxCss))
  } catch {
    // Shared FX stylesheet not present yet
  }
  for (const entry of readdirSync(srcDir).toSorted((a, b) => a.localeCompare(b))) {
    if (entry === '_internal') continue
    const cssPath = join(srcDir, entry, `${entry}.css`)
    try {
      if (statSync(cssPath).isFile()) imports.push(toPosix(cssPath))
    } catch {
      // No standalone CSS file for this component
    }
  }
  return imports
}

/**
 * Serves live workspace source files during `vite dev` so edits HMR instantly
 * without rebuilding `dist/` or restarting the dev server.
 * Production `vite build` continues to verify real built package exports.
 */
export default defineConfig(({ command }) => {
  const isDev = command === 'serve'

  return {
    plugins: [
      vue(),
      ...(isDev
        ? [
            {
              name: 'ace-comic-dev-style',
              apply: 'serve' as const,
              resolveId(id: string) {
                if (id === '@ace-comic/ui/style.css' || id === VIRTUAL_STYLE_ID) {
                  return RESOLVED_VIRTUAL_STYLE_ID
                }
              },
              load(id: string) {
                if (id !== RESOLVED_VIRTUAL_STYLE_ID) return
                return collectComponentCssImports()
                  .map((file) => `@import "${file}";`)
                  .join('\n')
              },
            },
          ]
        : []),
    ],
    resolve: isDev
      ? {
          // Order matters: subpath entries before bare package aliases.
          alias: [
            {
              find: /^@ace-comic\/ui\/reset\.css$/,
              replacement: join(pkg('tokens'), 'src/reset.css'),
            },
            {
              find: /^@ace-comic\/ui\/tokens\.css$/,
              replacement: join(pkg('tokens'), 'dist/tokens.css'),
            },
            { find: /^@ace-comic\/ui$/, replacement: join(pkg('ui'), 'src/index.ts') },
            {
              find: /^@ace-comic\/components$/,
              replacement: join(pkg('components'), 'src/index.ts'),
            },
            { find: /^@ace-comic\/hooks$/, replacement: join(pkg('hooks'), 'src/index.ts') },
            { find: /^@ace-comic\/motion$/, replacement: join(pkg('motion'), 'src/index.ts') },
            { find: /^@ace-comic\/icons$/, replacement: join(pkg('icons'), 'src/index.ts') },
            { find: /^@ace-comic\/resolver$/, replacement: join(pkg('resolver'), 'src/index.ts') },
          ],
        }
      : undefined,
    optimizeDeps: isDev
      ? {
          exclude: [
            '@ace-comic/ui',
            '@ace-comic/components',
            '@ace-comic/hooks',
            '@ace-comic/motion',
            '@ace-comic/icons',
            '@ace-comic/resolver',
          ],
        }
      : undefined,
    server: {
      fs: {
        allow: [repoRoot],
      },
    },
  }
})
