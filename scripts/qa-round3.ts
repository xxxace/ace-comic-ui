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
  const docsPort = 4185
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

    const initialMood = await page.evaluate(() => document.documentElement.dataset.acMood)

    // 1. ImpactFrame fix check: Click 必杀确认 (t=18ms, previously showed solid BLACK rectangle!)
    const playground = page.locator('.ac-home__playground').first()
    await playground.scrollIntoViewIfNeeded()
    await page.waitForTimeout(160)
    const heroBtn = playground.locator('button', { hasText: '必杀确认' })
    await heroBtn.click()
    await page.waitForTimeout(18)
    shots.push({
      label: `1. ImpactFrame t=18ms (mood=${initialMood} — ZERO solid black box!)`,
      img: `data:image/png;base64,${(await playground.locator('.ac-home__play-cell').first().screenshot({ type: 'png' })).toString('base64')}`,
    })
    await page.waitForTimeout(1400)

    // 2. Click VFX v2: Blank paper kira sparkle + rapid 3x combo!
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(120)
    await page.mouse.click(240, 150)
    await page.waitForTimeout(90)
    await page.mouse.click(248, 156)
    await page.waitForTimeout(90)
    await page.mouse.click(252, 160)
    await page.waitForTimeout(70)
    shots.push({
      label: '2. Blank Tap v2 (concave kira sparkle + open broken ink arcs + x3 combo!)',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png', clip: { x: 80, y: 80, width: 420, height: 220 } })).toString('base64')}`,
    })
    await page.waitForTimeout(500)

    // 3. Click VFX v2: Accent asymmetric G-pen wedges + micro-SFX (3rd accent click on tag/button)
    const ghostBtn = page.locator('.ac-home__actions button', { hasText: '浏览组件' })
    const box = await ghostBtn.boundingBox()
    if (box) {
      // click neutral nav button twice? Use safe click on `llms.txt` area or ghost button coords without navigating
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
      await page.waitForTimeout(100)
    }
    // Wait — clicking 浏览组件 navigates! Go back and use a non-nav button like a preset button for safe accent capture
    await page.goto(docsUrl, { waitUntil: 'networkidle' })
    await page.waitForSelector('.ac-home')
    const defaultSeg = page.locator('.ac-home__segmented-wrap button', { hasText: '默认' })
    await defaultSeg.click()
    await page.waitForTimeout(80)
    await defaultSeg.click()
    await page.waitForTimeout(80)
    await defaultSeg.click()
    await page.waitForTimeout(75)
    shots.push({
      label:
        '3. Accent Click v2 (3rd click -> asymmetric G-pen wedges + crescent smear + micro-SFX!)',
      img: `data:image/png;base64,${(await page.locator('.ac-home__preview').screenshot({ type: 'png' })).toString('base64')}`,
    })
    await page.waitForTimeout(600)

    // 4. Preset Cut-Ins: Crimson / Cyber / Mono
    for (const [label, btnText] of [
      ['4a. Preset Cut-In: 绯红 (轰燃!! / CRIMSON speed-lines)', '绯红'],
      ['4b. Preset Cut-In: 赛博 (接入! / CYBER pixel matrix)', '赛博'],
      ['4c. Preset Cut-In: 单色 (原稿! / G-PEN MONO hatching)', '单色'],
    ] as const) {
      await page.locator('.ac-home__segmented-wrap button', { hasText: btnText }).click()
      await page.waitForTimeout(260)
      shots.push({
        label,
        img: `data:image/png;base64,${(await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1360, height: 180 } })).toString('base64')}`,
      })
      await page.waitForTimeout(850)
    }
    // Return to default preset
    await page.locator('.ac-home__segmented-wrap button', { hasText: '默认' }).click()
    await page.waitForTimeout(1050)

    // 5. Light -> Dark Diagonal Manga Shutter Wipe!
    const appearanceBtn = page.locator('button.VPSwitchAppearance').first()
    await appearanceBtn.click()
    await page.waitForTimeout(210)
    shots.push({
      label: '5a. Light -> Dark Diagonal Shutter Wipe (t=210ms midpoint + 唰──! 暗夜切镜)',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })
    await page.waitForTimeout(850)

    // Dark -> Light reverse shutter!
    await appearanceBtn.click()
    await page.waitForTimeout(260)
    shots.push({
      label: '5b. Dark -> Light Reverse Wipe (t=260ms + 咔嚓! 破晓还原)',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png', clip: { x: 760, y: 0, width: 600, height: 320 } })).toString('base64')}`,
    })
    await page.waitForTimeout(850)

    // 6. Mood Seals: 静谧 -> 标准 -> 沉浸 (4-corner hollow lock-on!)
    for (const [label, btnText] of [
      ['6a. Mood Seal: 静谧 (静... quiet brush seal)', '静谧'],
      ['6b. Mood Seal: 标准 (咔! crisp cobalt stamp)', '标准'],
      ['6c. Mood Seal: 沉浸 (4-corner hollow lock-on + 咚!! 全开!)', '沉浸'],
    ] as const) {
      await page.locator('.ac-mood-switch__btn', { hasText: btnText }).click()
      await page.waitForTimeout(220)
      shots.push({
        label,
        img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
      })
      await page.waitForTimeout(820)
    }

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
      </style></head><body><h1>Round 3: Black Flash Fix, Click VFX v2 & Anime Scene Cuts</h1>${cards}</body></html>`,
      { waitUntil: 'load' },
    )
    const outPath = join(OUT_DIR, 'round3-scene-cuts.png')
    await sheet.screenshot({ path: outPath, fullPage: true })
    await sheet.close()
    console.log(`✅ Generated Round 3 visual sheet: ${outPath}`)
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
