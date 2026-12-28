import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { gzipSync } from 'node:zlib'
import StyleDictionary from 'style-dictionary'

const pkgDir = resolve(import.meta.dirname, '..')
const distDir = join(pkgDir, 'dist')
const toPosix = (p) => p.replaceAll('\\', '/')
mkdirSync(distDir, { recursive: true })

const primitiveGlob = toPosix(join(pkgDir, 'src/primitive/**/*.tokens.json'))

async function buildCssBlock(name, source, selector, options = {}) {
  const destination = `_${name}.css`
  const sd = new StyleDictionary({
    include: options.include ?? [],
    source,
    platforms: {
      css: {
        transformGroup: 'css',
        buildPath: `${toPosix(distDir)}/`,
        files: [
          {
            destination,
            format: 'css/variables',
            options: {
              outputReferences: true,
              selector,
            },
            ...(options.onlySource ? { filter: (token) => token.isSource } : {}),
          },
        ],
      },
      ...(options.emitJson
        ? {
            json: {
              transformGroup: 'js',
              buildPath: `${toPosix(distDir)}/`,
              files: [
                {
                  destination: 'tokens.json',
                  format: 'json/nested',
                },
              ],
            },
          }
        : {}),
    },
  })
  await sd.buildAllPlatforms()
  const raw = readFileSync(join(distDir, destination), 'utf8').trim()
  unlinkSync(join(distDir, destination))
  return raw
}

function injectDeclarations(block, lines) {
  const closeIdx = block.lastIndexOf('}')
  if (closeIdx === -1) return block
  const extra = lines.map((line) => `  ${line}`).join('\n')
  return `${block.slice(0, closeIdx)}${extra}\n}`
}

const lightBlock = injectDeclarations(
  await buildCssBlock(
    'light',
    [primitiveGlob, toPosix(join(pkgDir, 'src/semantic/light.tokens.json'))],
    ':root, [data-theme="light"]',
    { emitJson: true },
  ),
  ['color-scheme: light;'],
)

const darkBlock = injectDeclarations(
  await buildCssBlock(
    'dark',
    [toPosix(join(pkgDir, 'src/semantic/dark.tokens.json'))],
    '[data-theme="dark"]',
    { include: [primitiveGlob], onlySource: true },
  ),
  ['color-scheme: dark;'],
)

const presets = [
  {
    name: 'crimson',
    darkOverrides: {
      primary: 'var(--ac-color-crimson-400)',
      'primary-hover': 'var(--ac-color-crimson-500)',
      'primary-subtle': 'var(--ac-color-neutral-800)',
      'on-primary': 'var(--ac-color-neutral-900)',
      secondary: 'var(--ac-color-sky-400)',
      'on-secondary': 'var(--ac-color-neutral-900)',
      'shadow-accent': 'var(--ac-color-crimson-400)',
      'focus-ring': 'var(--ac-color-crimson-400)',
    },
  },
  {
    name: 'cyber',
    darkOverrides: {
      canvas: 'var(--ac-color-indigo-950)',
      surface: 'var(--ac-color-neutral-850)',
      ink: 'var(--ac-color-neutral-50)',
      border: 'var(--ac-color-neutral-50)',
      shadow: 'var(--ac-color-neutral-500)',
      primary: 'var(--ac-color-cyan-400)',
      'primary-hover': 'var(--ac-color-cyan-500)',
      'primary-subtle': 'var(--ac-color-neutral-800)',
      'on-primary': 'var(--ac-color-indigo-950)',
      secondary: 'var(--ac-color-sky-400)',
      'on-secondary': 'var(--ac-color-indigo-950)',
      'shadow-accent': 'var(--ac-color-cyan-400)',
      'focus-ring': 'var(--ac-color-cyan-400)',
    },
  },
  {
    name: 'mono',
    darkOverrides: {
      canvas: 'var(--ac-color-zinc-950)',
      surface: 'var(--ac-color-zinc-900)',
      'surface-muted': 'var(--ac-color-zinc-800)',
      ink: 'var(--ac-color-zinc-100)',
      'ink-muted': 'var(--ac-color-zinc-400)',
      border: 'var(--ac-color-zinc-100)',
      'border-subtle': 'var(--ac-color-zinc-600)',
      shadow: 'var(--ac-color-zinc-500)',
      'shadow-accent': 'var(--ac-color-zinc-400)',
      primary: 'var(--ac-color-zinc-100)',
      'primary-hover': 'var(--ac-color-zinc-200)',
      'primary-subtle': 'var(--ac-color-zinc-800)',
      'on-primary': 'var(--ac-color-zinc-950)',
      secondary: 'var(--ac-color-zinc-800)',
      'on-secondary': 'var(--ac-color-zinc-100)',
      'focus-ring': 'var(--ac-color-zinc-100)',
    },
  },
]

const presetBlocks = []
for (const preset of presets) {
  const lightPreset = await buildCssBlock(
    `preset-${preset.name}`,
    [toPosix(join(pkgDir, `src/semantic/presets/${preset.name}.tokens.json`))],
    `[data-ac-preset="${preset.name}"]`,
    { include: [primitiveGlob], onlySource: true },
  )
  presetBlocks.push(lightPreset)

  const darkLines = Object.entries(preset.darkOverrides).map(
    ([key, value]) => `  --ac-color-${key}: ${value};`,
  )
  presetBlocks.push(
    `[data-theme="dark"][data-ac-preset="${preset.name}"] {\n${darkLines.join('\n')}\n}`,
  )
}

if (!lightBlock.includes('--ac-color-surface') || !darkBlock.includes('--ac-color-surface')) {
  throw new Error('Style Dictionary generated incomplete token CSS output.')
}

// Guard against self-referential CSS custom properties (e.g. `--ac-foo: var(--ac-foo);`).
const selfRefRe = /^\s*(--ac-[a-z0-9-]+):\s*var\(\1\)\s*;/gm
const selfRefs = [...`${lightBlock}\n${darkBlock}`.matchAll(selfRefRe)].map((m) => m[1])
if (selfRefs.length > 0) {
  throw new Error(`Cyclic CSS token reference(s) detected: ${selfRefs.join(', ')}`)
}

const reducedMotionBlock = `[data-ac-motion="reduced"],
[data-ac-motion="none"] {
  --ac-motion-duration-press: 0ms;
  --ac-motion-duration-snappy: 0ms;
  --ac-motion-duration-pop: 0ms;
  --ac-motion-duration-panel: 0ms;
  --ac-motion-duration-impact: 0ms;
}

@media (prefers-reduced-motion: reduce) {
  :root {
    --ac-motion-duration-press: 0ms;
    --ac-motion-duration-snappy: 0ms;
    --ac-motion-duration-pop: 0ms;
    --ac-motion-duration-panel: 0ms;
    --ac-motion-duration-impact: 0ms;
  }
}`

const layeredTokens = `@layer ac.reset, ac.tokens, ac.base, ac.components, ac.utilities;

@layer ac.tokens {
${[lightBlock, darkBlock, ...presetBlocks, reducedMotionBlock].join('\n\n')}
}
`

writeFileSync(join(distDir, 'tokens.css'), layeredTokens)

const tailwindTheme = `/* Optional Tailwind CSS v4 @theme bridge (generated by @ace-comic/tokens) */
@theme {
  --color-ac-canvas: var(--ac-color-canvas);
  --color-ac-surface: var(--ac-color-surface);
  --color-ac-surface-muted: var(--ac-color-surface-muted);
  --color-ac-surface-elevated: var(--ac-color-surface-elevated);
  --color-ac-ink: var(--ac-color-ink);
  --color-ac-ink-muted: var(--ac-color-ink-muted);
  --color-ac-ink-inverse: var(--ac-color-ink-inverse);
  --color-ac-border: var(--ac-color-border);
  --color-ac-border-subtle: var(--ac-color-border-subtle);
  --color-ac-shadow: var(--ac-color-shadow);
  --color-ac-shadow-accent: var(--ac-color-shadow-accent);
  --color-ac-primary: var(--ac-color-primary);
  --color-ac-primary-hover: var(--ac-color-primary-hover);
  --color-ac-primary-subtle: var(--ac-color-primary-subtle);
  --color-ac-on-primary: var(--ac-color-on-primary);
  --color-ac-secondary: var(--ac-color-secondary);
  --color-ac-secondary-subtle: var(--ac-color-secondary-subtle);
  --color-ac-on-secondary: var(--ac-color-on-secondary);
  --color-ac-impact: var(--ac-color-impact);
  --color-ac-impact-hover: var(--ac-color-impact-hover);
  --color-ac-impact-subtle: var(--ac-color-impact-subtle);
  --color-ac-on-impact: var(--ac-color-on-impact);
  --color-ac-danger: var(--ac-color-danger);
  --color-ac-danger-hover: var(--ac-color-danger-hover);
  --color-ac-on-danger: var(--ac-color-on-danger);
  --color-ac-success: var(--ac-color-success);
  --color-ac-on-success: var(--ac-color-on-success);
  --color-ac-warning: var(--ac-color-warning);
  --color-ac-on-warning: var(--ac-color-on-warning);
  --color-ac-info: var(--ac-color-info);
  --color-ac-on-info: var(--ac-color-on-info);
  --color-ac-focus-ring: var(--ac-color-focus-ring);
  --font-ac-sans: var(--ac-font-family-sans);
  --font-ac-display: var(--ac-font-family-display);
  --font-ac-mono: var(--ac-font-family-mono);
  --radius-ac-none: var(--ac-radius-none);
  --radius-ac-xs: var(--ac-radius-xs);
  --radius-ac-sm: var(--ac-radius-sm);
  --radius-ac-md: var(--ac-radius-md);
  --radius-ac-lg: var(--ac-radius-lg);
  --radius-ac-xl: var(--ac-radius-xl);
  --radius-ac-pill: var(--ac-radius-pill);
}
`
writeFileSync(join(distDir, 'tokens.tailwind.css'), tailwindTheme)

const cssVarNames = [...new Set(lightBlock.match(/--ac-[a-z0-9-]+/g) ?? [])].toSorted()
const tokensDts = `// Auto-generated by @ace-comic/tokens. Do not edit by hand.
export type AcPresetName = 'default' | 'crimson' | 'cyber' | 'mono'
export type AcCssToken =
${cssVarNames.map((name) => `  | '${name}'`).join('\n')}
`
writeFileSync(join(distDir, 'tokens.d.ts'), tokensDts)

const resetCss = readFileSync(join(pkgDir, 'src/reset.css'), 'utf8')
writeFileSync(join(distDir, 'reset.css'), resetCss)

const tokensGzip = gzipSync(layeredTokens).length
const resetGzip = gzipSync(resetCss).length
console.log(
  `✅ Built @ace-comic/tokens (${cssVarNames.length} vars, 3 presets, dark + reduced-motion, tokens.css ${(tokensGzip / 1024).toFixed(2)} kB gz, reset.css ${(resetGzip / 1024).toFixed(2)} kB gz).`,
)
