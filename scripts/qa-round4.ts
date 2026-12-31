import { mkdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'

const ROOT = resolve(import.meta.dirname, '..')
const OUT_DIR = join(ROOT, '.qa-sheets')
mkdirSync(OUT_DIR, { recursive: true })

async function waitForServer(url: string, timeoutMs = 20000): Promise<void> {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`Timed out waiting for server at ${url}`)
}

function killTree(proc: ReturnType<typeof spawn>) {
  if (process.platform === 'win32' && proc.pid) {
    spawn('taskkill', ['/pid', String(proc.pid), '/T', '/F'], { stdio: 'ignore' })
  } else {
    proc.kill('SIGTERM')
  }
}

async function run() {
  const docsPort = 4186
  const docsUrl = `http://127.0.0.1:${docsPort}/`
  const docsProc = spawn(
    'pnpm',
    [
      '--filter',
      '@ace-comic/docs',
      'dev',
      '--port',
      String(docsPort),
      '--host',
      '127.0.0.1',
      '--strictPort',
    ],
    { cwd: ROOT, shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'] },
  )

  let serverLog = ''
  docsProc.stderr?.on('data', (c) => (serverLog += c.toString()))

  const browser = await chromium.launch({ headless: true })
  let exitCode = 0

  try {
    await waitForServer(docsUrl)
    const ctx = await browser.newContext({
      viewport: { width: 1360, height: 860 },
      deviceScaleFactor: 1.5,
    })
    const page = await ctx.newPage()
    const shots: { label: string; img: string }[] = []

    await page.goto(docsUrl, { waitUntil: 'networkidle' })
    await page.waitForSelector('.ac-home')

    // 1. ImpactFrame redesigned t=18ms + Hero SFX t=180ms
    const playground = page.locator('.ac-home__playground').first()
    await playground.scrollIntoViewIfNeeded()
    await page.waitForTimeout(180)
    const heroCell = playground.locator('.ac-home__play-cell').first()
    const heroBtn = playground.locator('button', { hasText: '必杀确认' })
    await heroBtn.click()
    await page.waitForTimeout(18)
    shots.push({
      label:
        '1a. ImpactFrame v2 t=18ms (organic radial snap ticks — ZERO rectangle box, ZERO corner lightning!)',
      img: `data:image/png;base64,${(await heroCell.screenshot({ type: 'png' })).toString('base64')}`,
    })
    await page.waitForTimeout(160)
    shots.push({
      label: '1b. AcImpactBurst t=178ms (scaled ~54px 咚!! SFX + smooth starburst)',
      img: `data:image/png;base64,${(await heroCell.screenshot({ type: 'png' })).toString('base64')}`,
    })
    await page.waitForTimeout(1400)

    // 2. Blank tap 3x combo (22px combo badge)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(140)
    await page.mouse.click(240, 150)
    await page.waitForTimeout(80)
    await page.mouse.click(248, 156)
    await page.waitForTimeout(80)
    await page.mouse.click(252, 160)
    await page.waitForTimeout(70)
    shots.push({
      label: '2. Blank Tap v2 (scaled 22px x3 combo badge)',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png', clip: { x: 80, y: 70, width: 420, height: 220 } })).toString('base64')}`,
    })
    await page.waitForTimeout(550)

    // 3. Accent click 3rd hit (30px micro-SFX!)
    const defaultSeg = page.locator('.ac-home__segmented-wrap button', { hasText: '默认' })
    await defaultSeg.click()
    await page.waitForTimeout(80)
    await defaultSeg.click()
    await page.waitForTimeout(80)
    await defaultSeg.click()
    await page.waitForTimeout(75)
    shots.push({
      label: '3. Accent Click v2 (scaled 30px 嗒!/啪!/咔! micro-SFX)',
      img: `data:image/png;base64,${(await page.locator('.ac-home__preview').screenshot({ type: 'png' })).toString('base64')}`,
    })
    await page.waitForTimeout(650)

    // 4. Light -> Dark View Transition Diagonal Reveal (midpoint t=220ms + post-blade stamp)
    const appearanceBtn = page.locator('button.VPSwitchAppearance').first()
    await appearanceBtn.click()
    await page.waitForTimeout(220)
    shots.push({
      label:
        '4a. Light -> Dark ViewTransition (t=220ms real-to-real 14deg cyan slash — ZERO black slab, ZERO dot skirt!)',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })
    await page.waitForTimeout(260)
    shots.push({
      label: '4b. Light -> Dark post-blade stamp (46px 唰──! · 暗夜切镜)',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png', clip: { x: 760, y: 0, width: 600, height: 280 } })).toString('base64')}`,
    })
    await page.waitForTimeout(820)

    // 4c. Dark -> Light reverse ViewTransition midpoint
    await appearanceBtn.click()
    await page.waitForTimeout(220)
    shots.push({
      label: '4c. Dark -> Light reverse ViewTransition (t=220ms cobalt slash)',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })
    await page.waitForTimeout(1150)

    // 5. Preset Cut-In + Synced Hero Art (Crimson / Mono)
    for (const [label, btnText] of [
      ['5a. Preset 绯红 (crimson hero glaze + clean static cut-in 28px)', '绯红'],
      ['5b. Preset 单色 (grayscale hero art + clean static cut-in 28px)', '单色'],
    ] as const) {
      await page.locator('.ac-home__segmented-wrap button', { hasText: btnText }).click()
      await page.waitForTimeout(260)
      shots.push({
        label,
        img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
      })
      await page.waitForTimeout(880)
    }

    // Return to default preset & verify mood comic seal (38px!)
    await page.locator('.ac-home__segmented-wrap button', { hasText: '默认' }).click()
    await page.waitForTimeout(1050)
    await page.locator('.ac-mood-switch__btn', { hasText: '标准' }).click()
    await page.waitForTimeout(800)
    await page.locator('.ac-mood-switch__btn', { hasText: '沉浸' }).click()
    await page.waitForTimeout(220)
    shots.push({
      label: '6. Mood Seal: 沉浸 (scaled 38px 咚!! 全开! + 4-corner lock-on)',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })

    await ctx.close()

    const sheet = await browser.newPage({
      viewport: { width: 1280, height: 1200 },
      deviceScaleFactor: 1,
    })
    const cards = shots
      .map((s) => `<div class="card"><div class="hdr">${s.label}</div><img src="${s.img}" /></div>`)
      .join('')
    await sheet.setContent(
      `<!doctype html><html><head><meta charset="utf-8" /><style>
        body { margin:0; padding:20px; background:#0f1117; color:#f4f6fa; font-family:"HarmonyOS Sans SC","Microsoft YaHei UI",system-ui,sans-serif; }
        h1 { margin:0 0 14px; font-size:20px; }
        .card { margin-bottom:20px; border:2px solid #334155; background:#171a23; border-radius:8px; padding:12px; }
        .hdr { font-size:13px; font-weight:700; margin-bottom:8px; }
        img { display:block; max-width:100%; height:auto; border-radius:4px; }
      </style></head><body><h1>Round 4: Scaled SFX, ViewTransition Diagonal Reveal & ImpactFrame v2</h1>${cards}</body></html>`,
      { waitUntil: 'load' },
    )
    const outPath = join(OUT_DIR, 'round4-polish.png')
    await sheet.screenshot({ path: outPath, fullPage: true })
    await sheet.close()
    console.log(`✅ Generated Round 4 visual sheet: ${outPath}`)
  } catch (err) {
    exitCode = 1
    console.error(err)
    if (serverLog) console.error('Server log:\n' + serverLog)
  } finally {
    await browser.close()
    killTree(docsProc)
    await new Promise((r) => setTimeout(r, 400))
    process.exit(exitCode)
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
