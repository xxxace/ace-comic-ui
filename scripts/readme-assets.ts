/**
 * Generates the README screenshots from the real built docs site.
 *
 * Usage: pnpm readme:assets (runs `pnpm docs:build` first).
 * Requires: ffmpeg on PATH for WebP compression (libwebp).
 * Outputs: .github/assets/readme/{hero-light,hero-dark,showcase-docs,showcase-playground}.webp
 */
import { existsSync, mkdirSync, rmSync } from 'node:fs'
import { spawn, spawnSync } from 'node:child_process'
import { join, resolve } from 'node:path'
import { chromium, type Browser, type BrowserContext, type Page } from 'playwright'

const ROOT = resolve(import.meta.dirname, '..')
const DIST_DIR = join(ROOT, 'apps', 'docs', '.vitepress', 'dist')
const OUT_DIR = join(ROOT, '.github', 'assets', 'readme')
const TMP_DIR = join(ROOT, '.qa-sheets', 'readme-assets')
const PORT = 4191
// Must match `base` in apps/docs/.vitepress/config.mts.
const DOCS_BASE = '/ace-comic-ui/'
const BASE_URL = `http://127.0.0.1:${PORT}${DOCS_BASE.replace(/\/$/, '')}`

const hasFfmpeg = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0

if (!hasFfmpeg) {
  console.error('ffmpeg (with libwebp) is required to generate WebP README assets.')
  process.exit(1)
}
if (!existsSync(DIST_DIR)) {
  console.error('Missing apps/docs build. Run `pnpm docs:build` before `pnpm readme:assets`.')
  process.exit(1)
}

mkdirSync(OUT_DIR, { recursive: true })
mkdirSync(TMP_DIR, { recursive: true })

function waitForServer(url: string, timeoutMs = 30000): Promise<void> {
  const start = Date.now()
  return new Promise((resolvePromise, reject) => {
    const poll = async (): Promise<void> => {
      try {
        const res = await fetch(url)
        if (res.ok) {
          resolvePromise()
          return
        }
      } catch {
        // server not ready yet
      }
      if (Date.now() - start > timeoutMs) {
        reject(new Error(`Timed out waiting for preview server at ${url}`))
        return
      }
      setTimeout(() => void poll(), 250)
    }
    void poll()
  })
}

function killTree(proc: ReturnType<typeof spawn>): void {
  if (proc.exitCode !== null) return
  if (process.platform === 'win32' && proc.pid) {
    spawnSync('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' })
  } else {
    proc.kill('SIGTERM')
  }
}

/** Saves `page`/element screenshot as PNG in the ignored temp dir, then converts to WebP. */
async function saveWebp(name: string, pngPath: string): Promise<void> {
  const webpPath = join(OUT_DIR, `${name}.webp`)
  const result = spawnSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-i',
      pngPath,
      '-c:v',
      'libwebp',
      '-quality',
      '88',
      '-compression_level',
      '6',
      webpPath,
    ],
    { stdio: 'inherit' },
  )
  if (result.status !== 0) throw new Error(`ffmpeg failed for ${name}`)
  console.log(`[readme-assets] ${webpPath}`)
}

async function openDocsPage(
  browser: Browser,
  theme: 'light' | 'dark',
  viewport: { width: number; height: number },
): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({
    viewport,
    deviceScaleFactor: 1,
    locale: 'zh-CN',
    colorScheme: theme,
    reducedMotion: 'reduce',
  })
  await context.addInitScript((nextTheme) => {
    localStorage.setItem('vitepress-theme-appearance', nextTheme)
    localStorage.setItem('ac-docs-mood', 'comic')
  }, theme)
  const page = await context.newPage()
  return { context, page }
}

async function settle(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(500)
}

async function shootHero(browser: Browser, theme: 'light' | 'dark'): Promise<void> {
  const { context, page } = await openDocsPage(browser, theme, { width: 1440, height: 1000 })
  try {
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.ac-home__hero')
    await settle(page)
    const heroBottom = await page.evaluate(() => {
      const hero = document.querySelector('.ac-home__hero')
      if (!hero) return 0
      return Math.ceil(hero.getBoundingClientRect().bottom + window.scrollY)
    })
    if (heroBottom < 600) throw new Error(`Unexpected hero height: ${heroBottom}`)
    await page.setViewportSize({ width: 1440, height: heroBottom })
    await page.waitForTimeout(250)
    const pngPath = join(TMP_DIR, `hero-${theme}.png`)
    await page.screenshot({ path: pngPath })
    await saveWebp(`hero-${theme}`, pngPath)
  } finally {
    await context.close()
  }
}

async function shootShowcase(browser: Browser): Promise<void> {
  const { context, page } = await openDocsPage(browser, 'light', { width: 1440, height: 828 })
  try {
    // Auto-generated component documentation with live demos.
    await page.goto(`${BASE_URL}/components/button`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.vp-doc')
    await settle(page)
    const docsPng = join(TMP_DIR, 'showcase-docs.png')
    await page.screenshot({ path: docsPng })
    await saveWebp('showcase-docs', docsPng)

    // Interactive playground section on the docs home.
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.ac-home__playground')
    await settle(page)
    const playgroundBox = await page.evaluate(() => {
      const el = document.querySelector('.ac-home__playground')
      if (!el) return null
      const rect = el.getBoundingClientRect()
      return { top: rect.top + window.scrollY, height: rect.height }
    })
    if (!playgroundBox) throw new Error('Playground section is missing')
    const topGap = 96
    const bottomPad = 14
    const viewportHeight = Math.ceil(playgroundBox.height + topGap + bottomPad)
    await page.setViewportSize({ width: 1440, height: viewportHeight })
    await page.evaluate((y) => window.scrollTo(0, y), playgroundBox.top - topGap)
    await page.waitForTimeout(300)
    const playgroundPng = join(TMP_DIR, 'showcase-playground.png')
    await page.screenshot({ path: playgroundPng })
    await saveWebp('showcase-playground', playgroundPng)
  } finally {
    await context.close()
  }
}

async function main(): Promise<void> {
  const proc = spawn(
    'pnpm',
    [
      '--filter',
      '@ace-comic/docs',
      'preview',
      '--port',
      String(PORT),
      '--host',
      '127.0.0.1',
      '--strictPort',
    ],
    { cwd: ROOT, shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'] },
  )
  const browser = await chromium.launch({ headless: true })
  try {
    await waitForServer(`${BASE_URL}/`)
    await shootHero(browser, 'light')
    await shootHero(browser, 'dark')
    await shootShowcase(browser)
  } finally {
    await browser.close()
    killTree(proc)
    await new Promise((r) => setTimeout(r, 400))
    rmSync(TMP_DIR, { recursive: true, force: true })
  }
}

await main()
