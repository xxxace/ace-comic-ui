import { execFileSync, spawnSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const PUBLISH_PACKAGES = [
  'tokens',
  'hooks',
  'motion',
  'icons',
  'resolver',
  'components',
  'ui',
] as const

interface PackageJson {
  name?: string
  version?: string
  license?: string
  private?: boolean
  publishConfig?: { access?: string }
  exports?: Record<string, unknown>
  dependencies?: Record<string, string>
  peerDependencies?: Record<string, string>
  optionalDependencies?: Record<string, string>
}

interface AttwProblem {
  kind: string
  entrypoint?: string
  resolutionKind?: string
}

interface AttwResult {
  analysis?: {
    problems?: AttwProblem[]
    types?: { kind: string }
  }
}

const isWin = process.platform === 'win32'
const pnpmBin = isWin ? 'cmd.exe' : 'pnpm'
const pnpmArgs = (args: string[]) => (isWin ? ['/c', 'pnpm', ...args] : args)

function runPnpm(args: string[], options?: { cwd?: string; capture?: boolean }): string {
  const result = execFileSync(pnpmBin, pnpmArgs(args), {
    cwd: options?.cwd ?? ROOT,
    encoding: 'utf8',
    stdio: options?.capture ? ['ignore', 'pipe', 'pipe'] : 'inherit',
  })
  return typeof result === 'string' ? result : ''
}

function runAttwJson(tarPath: string): AttwResult {
  const result = spawnSync(
    pnpmBin,
    pnpmArgs(['exec', 'attw', tarPath, '--profile', 'esm-only', '--format', 'json']),
    {
      cwd: ROOT,
      encoding: 'utf8',
      maxBuffer: 50 * 1024 * 1024,
    },
  )
  const out = result.stdout?.trim() ?? ''
  if (!out) {
    throw new Error(`attw produced no JSON output for ${tarPath}: ${result.stderr ?? ''}`)
  }
  return JSON.parse(out) as AttwResult
}

function runNodeBin(binPath: string, args: string[], cwd: string): void {
  execFileSync(process.execPath, [binPath, ...args], {
    cwd,
    encoding: 'utf8',
    stdio: 'inherit',
  })
}

function collectExportTargets(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') {
    out.push(value)
    return out
  }
  if (value && typeof value === 'object') {
    for (const nested of Object.values(value)) {
      collectExportTargets(nested, out)
    }
  }
  return out
}

function extractTar(tarPath: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true })
  execFileSync('tar', ['-xzf', tarPath, '-C', destDir], { stdio: 'inherit' })
}

function listTar(tarPath: string): string[] {
  const output = execFileSync('tar', ['-tzf', tarPath], { encoding: 'utf8' })
  return output
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
}

function readTarFile(tarPath: string, entry: string): string {
  return execFileSync('tar', ['-xOf', tarPath, entry], { encoding: 'utf8' })
}

function symlinkDir(target: string, linkPath: string): void {
  mkdirSync(dirname(linkPath), { recursive: true })
  symlinkSync(target, linkPath, isWin ? 'junction' : 'dir')
}

function findPackageRoot(fromDir: string, pkgName: string): string {
  const req = createRequire(join(fromDir, 'package.json'))
  try {
    return dirname(req.resolve(`${pkgName}/package.json`))
  } catch {
    const entry = req.resolve(pkgName)
    let cur = dirname(entry)
    while (cur !== dirname(cur)) {
      const candidate = join(cur, 'package.json')
      if (existsSync(candidate)) {
        const parsed = JSON.parse(readFileSync(candidate, 'utf8')) as PackageJson
        if (parsed.name === pkgName) return cur
      }
      cur = dirname(cur)
    }
    throw new Error(`Unable to locate package root for ${pkgName} from ${fromDir}`)
  }
}

const errors: string[] = []
const tmpRoot = mkdtempSync(join(tmpdir(), 'ace-comic-verify-publish-'))
const packDir = join(tmpRoot, 'tarballs')
const consumerDir = join(tmpRoot, 'consumer')
mkdirSync(packDir, { recursive: true })
mkdirSync(consumerDir, { recursive: true })

try {
  // 1. Pack all publishable packages (triggers prepack so LICENSE & web-types.json are bundled) & validate tarball contents/metadata
  console.log('\n[1/4] Packing tarballs and checking metadata/contents...')
  const tarBySlug = new Map<string, string>()
  let uiVersion = ''

  for (const slug of PUBLISH_PACKAGES) {
    const pkgDir = join(ROOT, 'packages', slug)
    runPnpm(['--filter', `@ace-comic/${slug}`, 'pack', '--pack-destination', packDir], {
      capture: true,
    })
    const expectedPrefix = `ace-comic-${slug}-`
    const packFiles = execFileSync(
      'node',
      [
        '-e',
        `const fs=require('node:fs');console.log(fs.readdirSync(process.argv[1]).filter(f=>f.startsWith(process.argv[2])&&f.endsWith('.tgz')).join('\\n'))`,
        packDir,
        expectedPrefix,
      ],
      { encoding: 'utf8' },
    )
      .split(/\r?\n/)
      .filter(Boolean)

    const tarName = packFiles[0]
    if (!tarName) {
      errors.push(`[@ace-comic/${slug}] failed to locate packed tarball.`)
      continue
    }
    const tarPath = join(packDir, tarName)
    tarBySlug.set(slug, tarPath)

    const entries = listTar(tarPath)
    const entrySet = new Set(entries)

    if (!entrySet.has('package/package.json')) {
      errors.push(`[@ace-comic/${slug}] missing package/package.json in tarball.`)
    }
    if (!entrySet.has('package/LICENSE')) {
      errors.push(`[@ace-comic/${slug}] missing package/LICENSE in tarball (ADR-0005).`)
    }

    const forbidden = entries.filter((entry) => {
      if (entry === 'package/LICENSE' || entry === 'package/README.md') return false
      return (
        entry.startsWith('package/src/') ||
        entry.includes('/demos/') ||
        entry.includes('/node_modules/') ||
        /\/SPEC(\.en)?\.md$/.test(entry) ||
        /\.test\./.test(entry) ||
        /\.stories\./.test(entry) ||
        entry.endsWith('.map') ||
        /\.env(\.|$)/.test(entry)
      )
    })
    if (forbidden.length > 0) {
      errors.push(
        `[@ace-comic/${slug}] tarball contains forbidden files: ${forbidden.slice(0, 5).join(', ')}`,
      )
    }

    const packedPkg = JSON.parse(readTarFile(tarPath, 'package/package.json')) as PackageJson
    if (packedPkg.private) {
      errors.push(`[@ace-comic/${slug}] must not be marked private.`)
    }
    if (packedPkg.license !== 'SEE LICENSE IN LICENSE') {
      errors.push(
        `[@ace-comic/${slug}] packed license must be "SEE LICENSE IN LICENSE" (found ${String(packedPkg.license)}).`,
      )
    }
    if (packedPkg.publishConfig?.access !== 'public') {
      errors.push(`[@ace-comic/${slug}] missing publishConfig.access = "public".`)
    }

    for (const groupName of ['dependencies', 'peerDependencies', 'optionalDependencies'] as const) {
      const group = packedPkg[groupName] ?? {}
      for (const [dep, range] of Object.entries(group)) {
        if (range.startsWith('workspace:') || range.startsWith('catalog:')) {
          errors.push(
            `[@ace-comic/${slug}] unresolved protocol in ${groupName}.${dep}: "${range}".`,
          )
        }
      }
    }

    for (const target of collectExportTargets(packedPkg.exports)) {
      const normalized = `package/${target.replace(/^\.\//, '')}`
      if (!entrySet.has(normalized)) {
        errors.push(`[@ace-comic/${slug}] export target missing from tarball: ${target}`)
      }
    }

    if (slug === 'ui') {
      uiVersion = packedPkg.version ?? ''
      if (!entrySet.has('package/README.md')) {
        errors.push('[@ace-comic/ui] missing package/README.md in tarball.')
      }
      if (!entrySet.has('package/volar.d.ts')) {
        errors.push('[@ace-comic/ui] missing package/volar.d.ts in tarball.')
      }
      if (!entrySet.has('package/dist/web-types.json')) {
        errors.push(
          '[@ace-comic/ui] missing package/dist/web-types.json (run pnpm build before pnpm verify:publish).',
        )
      } else {
        const webTypes = JSON.parse(readTarFile(tarPath, 'package/dist/web-types.json')) as {
          version?: string
        }
        if (webTypes.version !== uiVersion) {
          errors.push(
            `[@ace-comic/ui] web-types.json version (${String(webTypes.version)}) !== package version (${uiVersion}).`,
          )
        }
      }
    }

    if (!existsSync(join(pkgDir, 'dist'))) {
      errors.push(`[@ace-comic/${slug}] dist/ directory missing.`)
    }
    console.log(`  ✓ @ace-comic/${slug} (${entries.length} files packed)`)
  }

  // 2. Run publint on every publishable package (now that prepack populated LICENSE & web-types.json)
  console.log('\n[2/4] Running publint across publishable packages...')
  for (const slug of PUBLISH_PACKAGES) {
    runPnpm(['exec', 'publint', `packages/${slug}`])
  }

  // 3. Run attw (Are The Types Wrong) on every packed tarball (ESM-only profile, excluding pure CSS/token non-JS exports)
  console.log('\n[3/4] Running @arethetypeswrong/cli (attw) on packed tarballs...')
  const attwExcludes: Partial<Record<(typeof PUBLISH_PACKAGES)[number], string[]>> = {
    tokens: ['css', 'reset', 'tailwind'],
  }
  for (const slug of PUBLISH_PACKAGES) {
    const tarPath = tarBySlug.get(slug)
    if (!tarPath) continue
    const parsed = runAttwJson(tarPath)
    const problems = (parsed.analysis?.problems ?? []).filter((problem) => {
      const ep = problem.entrypoint ?? ''
      if (ep.endsWith('.css')) return false
      if (ep.endsWith('/package.json')) return false
      if (ep.endsWith('/web-types.json')) return false
      if (problem.resolutionKind === 'node10' || problem.resolutionKind === 'node16-cjs') {
        return false
      }
      const slugExcludes = attwExcludes[slug] ?? []
      if (slugExcludes.some((ex) => ep === `./${ex}`)) return false
      return true
    })
    if (problems.length > 0) {
      errors.push(
        `[@ace-comic/${slug}] attw reported ${problems.length} type problem(s): ${problems
          .map((p) => `${p.kind} (${p.entrypoint ?? 'unknown'} @ ${p.resolutionKind ?? 'unknown'})`)
          .join(', ')}`,
      )
    } else {
      console.log(`  ✓ @ace-comic/${slug} ESM + bundler types resolved cleanly`)
    }
  }

  // 4. External isolated consumer test (extracted tarballs + vue-tsc bundler & node16 + vite build)
  console.log('\n[4/4] Verifying external Vue 3.5+ consumer TypeScript & Vite build...')
  const consumerNodeModules = join(consumerDir, 'node_modules')
  for (const slug of PUBLISH_PACKAGES) {
    const tarPath = tarBySlug.get(slug)
    if (!tarPath) continue
    const extractDir = join(tmpRoot, 'extracted', slug)
    extractTar(tarPath, extractDir)
    const targetDir = join(consumerNodeModules, '@ace-comic', slug)
    mkdirSync(dirname(targetDir), { recursive: true })
    renameSync(join(extractDir, 'package'), targetDir)
  }

  // Link runtime peer/transitive dependencies from the workspace store (never workspace source!)
  const componentsDir = join(ROOT, 'packages', 'components')
  symlinkDir(findPackageRoot(ROOT, 'vue'), join(consumerNodeModules, 'vue'))
  for (const runtimeDep of ['reka-ui', '@floating-ui/vue', '@vueuse/core']) {
    symlinkDir(
      findPackageRoot(componentsDir, runtimeDep),
      join(consumerNodeModules, runtimeDep),
    )
  }

  writeFileSync(
    join(consumerDir, 'package.json'),
    JSON.stringify(
      {
        name: 'ac-consumer-smoke',
        private: true,
        type: 'module',
        dependencies: {
          '@ace-comic/ui': uiVersion || '0.0.1',
          vue: '>=3.5.0',
        },
      },
      null,
      2,
    ),
  )

  const vitePkgRoot = findPackageRoot(ROOT, 'vite')
  symlinkDir(vitePkgRoot, join(consumerNodeModules, 'vite'))
  symlinkDir(
    findPackageRoot(ROOT, '@vitejs/plugin-vue'),
    join(consumerNodeModules, '@vitejs/plugin-vue'),
  )

  writeFileSync(
    join(consumerDir, 'env.d.ts'),
    `/// <reference types="vite/client" />\n/// <reference types="@ace-comic/ui/volar" />\n`,
  )

  writeFileSync(
    join(consumerDir, 'main.ts'),
    `import { createApp } from 'vue'
import AceComicUI, {
  AcButton,
  AcConfigProvider,
  AcDialog,
  AcIcon,
  useAcToast,
  useNamespace,
  AC_MOTION_DURATION,
  type AcButtonExpose,
  type AcButtonProps,
  type AcCssToken,
  type AcPresetName,
} from '@ace-comic/ui'
import { AceComicResolver } from '@ace-comic/ui/resolver'
import { AcButton as DirectButton } from '@ace-comic/components/button'
import '@ace-comic/ui/reset.css'
import '@ace-comic/ui/style.css'
import '@ace-comic/ui/button/style.css'
import '@ace-comic/ui/tokens.css'
import App from './App.vue'

const variant: NonNullable<AcButtonProps['variant']> = 'primary'
const preset: AcPresetName = 'crimson'
const token: AcCssToken = '--ac-color-primary'
const resolver = AceComicResolver({ importStyle: true })
const ns = useNamespace('demo')
const ms: number = AC_MOTION_DURATION.snappy
const _check: [typeof AcButton, typeof AcConfigProvider, typeof AcDialog, typeof AcIcon, typeof DirectButton, typeof useAcToast, typeof variant, typeof preset, typeof token, typeof resolver, typeof ns, typeof ms] = [
  AcButton,
  AcConfigProvider,
  AcDialog,
  AcIcon,
  DirectButton,
  useAcToast,
  variant,
  preset,
  token,
  resolver,
  ns,
  ms,
]
export type _ExposeCheck = AcButtonExpose
export const app = createApp(App).use(AceComicUI)
export { _check }
`,
  )

  writeFileSync(
    join(consumerDir, 'App.vue'),
    `<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { AcButton, type AcButtonExpose } from '@ace-comic/ui'

const open = ref(false)
const btnRef = useTemplateRef<AcButtonExpose>('btnRef')
function onClick(event: MouseEvent) {
  if (event.type === 'click') open.value = !open.value
  btnRef.value?.focus()
}
</script>

<template>
  <AcConfigProvider theme="light" preset="default">
    <AcButton ref="btnRef" variant="primary" size="md" @click="onClick">
      OK
    </AcButton>
    <AcDialog v-model:open="open" title="Hello" description="World">
      Body
    </AcDialog>
    <AcIcon :size="16" label="star">
      <svg viewBox="0 0 16 16" />
    </AcIcon>
  </AcConfigProvider>
</template>
`,
  )

  writeFileSync(
    join(consumerDir, 'negative-types.ts'),
    `import type { AcButtonProps, AcPresetName } from '@ace-comic/ui'

// @ts-expect-error invalid variant must fail typecheck
export const badVariant: AcButtonProps['variant'] = 'not-a-variant'

// @ts-expect-error invalid preset must fail typecheck
export const badPreset: AcPresetName = 'unknown-preset'
`,
  )

  writeFileSync(
    join(consumerDir, 'tsconfig.bundler.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ESNext',
          module: 'ESNext',
          moduleResolution: 'bundler',
          strict: true,
          verbatimModuleSyntax: true,
          noUncheckedSideEffectImports: true,
          skipLibCheck: true,
          noEmit: true,
          types: ['vite/client', '@ace-comic/ui/volar'],
        },
        include: ['env.d.ts', 'main.ts', 'App.vue', 'negative-types.ts'],
      },
      null,
      2,
    ),
  )

  // Node16 check file skips CSS side effects (those are bundler-only)
  writeFileSync(
    join(consumerDir, 'node16-check.ts'),
    `import AceComicUI, {
  AcButton,
  AcDialog,
  useAcToast,
  type AcButtonProps,
  type AcPresetName,
} from '@ace-comic/ui'
import { AceComicResolver } from '@ace-comic/ui/resolver'
import { AcButton as DirectButton } from '@ace-comic/components/button'

export const check = [AceComicUI, AcButton, AcDialog, DirectButton, useAcToast, AceComicResolver]
export type CheckTypes = [AcButtonProps['variant'], AcPresetName]
`,
  )
  writeFileSync(
    join(consumerDir, 'tsconfig.node16.json'),
    JSON.stringify(
      {
        compilerOptions: {
          target: 'ESNext',
          module: 'Node16',
          moduleResolution: 'Node16',
          strict: true,
          verbatimModuleSyntax: true,
          skipLibCheck: true,
          noEmit: true,
          types: ['@ace-comic/ui/volar'],
        },
        include: ['node16-check.ts', 'negative-types.ts'],
      },
      null,
      2,
    ),
  )

  const vueTscRoot = findPackageRoot(ROOT, 'vue-tsc')
  const vueTscBin = join(vueTscRoot, 'bin', 'vue-tsc.js')
  runNodeBin(vueTscBin, ['--noEmit', '-p', 'tsconfig.bundler.json'], consumerDir)
  console.log('  ✓ vue-tsc passed (bundler + strict + noUncheckedSideEffectImports + volar)')

  runNodeBin(vueTscBin, ['--noEmit', '-p', 'tsconfig.node16.json'], consumerDir)
  console.log('  ✓ vue-tsc passed (node16 + strict + verbatimModuleSyntax + volar)')

  // Real Vite bundle build against the extracted tarballs
  writeFileSync(
    join(consumerDir, 'index.html'),
    `<!doctype html><html><body><div id="app"></div><script type="module" src="/main.ts"></script></body></html>\n`,
  )
  writeFileSync(
    join(consumerDir, 'vite.config.ts'),
    `import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
})
`,
  )
  const vitePkg = JSON.parse(readFileSync(join(vitePkgRoot, 'package.json'), 'utf8')) as {
    bin?: Record<string, string> | string
  }
  const viteBinRel = typeof vitePkg.bin === 'string' ? vitePkg.bin : vitePkg.bin?.vite
  if (!viteBinRel) {
    throw new Error('Could not resolve vite CLI binary path.')
  }
  runNodeBin(join(vitePkgRoot, viteBinRel), ['build'], consumerDir)
  console.log('  ✓ vite build succeeded against packed tarballs')

  if (errors.length > 0) {
    console.error('\n❌ Publish verification failed:\n')
    for (const err of errors) console.error(`  - ${err}`)
    console.error('')
    process.exit(1)
  }

  console.log(
    `\n✅ All publish verification checks passed for ${PUBLISH_PACKAGES.length} package(s) (publint, tarballs, attw, vue-tsc bundler/node16, vite build).`,
  )
} finally {
  rmSync(tmpRoot, { recursive: true, force: true })
}
