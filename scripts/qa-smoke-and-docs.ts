import { mkdirSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'

const ROOT = resolve(import.meta.dirname, '..')
const OUT_DIR = join(ROOT, '.qa-sheets')
mkdirSync(OUT_DIR, { recursive: true })

const SMOKE_TS = [120, 380, 620, 740, 860, 960, 1080, 1200, 1300] as const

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
  const pgPort = 4182
  const docsPort = 4183
  const pgUrl = `http://127.0.0.1:${pgPort}/`
  const docsUrl = `http://127.0.0.1:${docsPort}/`

  const pgProc = spawn(
    'pnpm',
    [
      '--filter',
      '@ace-comic/playground',
      'dev',
      '--port',
      String(pgPort),
      '--host',
      '127.0.0.1',
      '--strictPort',
      '--bypass-lock',
    ],
    { cwd: ROOT, shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'] },
  )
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
  pgProc.stderr?.on('data', (c) => (serverLog += c.toString()))
  docsProc.stderr?.on('data', (c) => (serverLog += c.toString()))

  const browser = await chromium.launch({ headless: true })
  let exitCode = 0

  try {
    await Promise.all([waitForServer(pgUrl), waitForServer(docsUrl)])

    // 1. Macro Smoke + Gravity Debris Strip (120 -> 1300ms)
    const smokeCtx = await browser.newContext({
      viewport: { width: 1400, height: 960 },
      deviceScaleFactor: 2,
    })
    const smokePage = await smokeCtx.newPage()
    const smokeThemes: { label: string; theme: 'light' | 'dark'; preset: string }[] = [
      { label: 'v3 Smooth Smoke + Gravity (Light / default)', theme: 'light', preset: 'default' },
      { label: 'v3 Smooth Smoke + Gravity (Dark / default)', theme: 'dark', preset: 'default' },
      { label: 'v3 Smooth Smoke + Gravity (Light / mono)', theme: 'light', preset: 'mono' },
      { label: 'v3 Smooth Smoke + Gravity (Dark / cyber)', theme: 'dark', preset: 'cyber' },
    ]
    const smokeRows: { label: string; cells: string[] }[] = []

    for (const row of smokeThemes) {
      await smokePage.goto(
        `${pgUrl}?tab=lab&theme=${row.theme}&preset=${row.preset}&locale=zh-CN&motion=full#lab`,
        { waitUntil: 'networkidle' },
      )
      await smokePage.waitForSelector('[data-qa-target="hero-sfx"]')
      const target = smokePage.locator('[data-qa-target="hero-sfx"]')
      const cells: string[] = []
      for (const ms of SMOKE_TS) {
        await smokePage.evaluate(async (t) => {
          const lab = (
            window as Window & { acMotionLab?: { seekTo: (v: number) => Promise<void> } }
          ).acMotionLab
          if (lab) await lab.seekTo(t)
        }, ms)
        await smokePage.waitForTimeout(25)
        const buf = await target.screenshot({ type: 'png' })
        cells.push(`data:image/png;base64,${buf.toString('base64')}`)
      }
      smokeRows.push({ label: row.label, cells })
    }
    await smokeCtx.close()

    const smokeSheet = await browser.newPage({
      viewport: { width: 2140, height: 1080 },
      deviceScaleFactor: 1,
    })
    const headers = SMOKE_TS.map((t) => `<th>${t}ms</th>`).join('')
    const rowsHtml = smokeRows
      .map(
        (r) =>
          `<tr><td class="lbl">${r.label}</td>${r.cells.map((s) => `<td><img src="${s}" /></td>`).join('')}</tr>`,
      )
      .join('')
    await smokeSheet.setContent(
      `<!doctype html><html><head><meta charset="utf-8" /><style>
        body { margin:0; padding:20px; background:#0f1117; color:#f4f6fa; font-family: system-ui, sans-serif; }
        h1 { margin:0 0 6px; font-size:20px; }
        p { margin:0 0 12px; font-size:13px; color:#94a3b8; }
        table { border-collapse:collapse; width:100%; background:#171a23; border:2px solid #334155; }
        th, td { border:1px solid #334155; padding:4px; text-align:center; vertical-align:middle; }
        th { background:#222634; font-family:ui-monospace,monospace; font-size:12px; padding:6px; }
        td.lbl { text-align:left; width:210px; padding:8px 10px; font-size:12px; font-weight:700; }
        img { display:block; width:196px; height:auto; }
      </style></head><body>
        <h1>v3 Smooth Smoke + Gravity Debris Strip (120ms → 1300ms)</h1>
        <p>Unified Layer A -> Venn-overlapping soft gray discs (zero seams, zero gear stutter) + low-pop gravity rubble plunging downward</p>
        <table><thead><tr><th>Preset</th>${headers}</tr></thead><tbody>${rowsHtml}</tbody></table>
      </body></html>`,
      { waitUntil: 'load' },
    )
    const smokeOut = join(OUT_DIR, 'smoke-closeup.png')
    await smokeSheet.screenshot({ path: smokeOut, fullPage: true })
    await smokeSheet.close()
    console.log(`✅ Generated smoke macro strip: ${smokeOut}`)

    // 2. Live Official Docs Site (`apps/docs`) Verification
    const docsCtx = await browser.newContext({
      viewport: { width: 1360, height: 900 },
      deviceScaleFactor: 1.5,
    })
    const docsPage = await docsCtx.newPage()
    const shots: { label: string; img: string }[] = []

    await docsPage.goto(docsUrl, { waitUntil: 'networkidle' })
    await docsPage.waitForSelector('.ac-home')

    // Shot 1: Initial Hero (verify ZERO idle 轰 stamps at energyLevel=35 + red 60 badge!)
    const badgeColorDefault = await docsPage.evaluate(() => {
      const el = document.querySelector('.ac-home__actions .ac-badge__content')
      return el ? getComputedStyle(el).backgroundColor : 'missing'
    })
    shots.push({
      label: `1. Initial Hero (badge bg: ${badgeColorDefault}, knob MUST have ZERO idle 轰!)`,
      img: `data:image/png;base64,${(await docsPage.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // Shot 2: Turn Knob to 100 + click Like + toggle Switch (check interaction-only SFX + afterimage + spacing!)
    await docsPage.locator('.ac-home .ac-like-button').click()
    await docsPage.locator('.ac-home .ac-switch__control').click()
    const knobDial = docsPage.locator('.ac-home .ac-knob__dial')
    await knobDial.focus()
    for (let i = 0; i < 14; i += 1) {
      await knobDial.press('ArrowUp')
    }
    await docsPage.waitForTimeout(160)
    shots.push({
      label:
        '2. Active Interaction: Knob->100 + Like + Switch (check SFX sizing, afterimage & spacing)',
      img: `data:image/png;base64,${(await docsPage.locator('.ac-home__preview').screenshot({ type: 'png' })).toString('base64')}`,
    })

    // Shot 2b: Wait 1500ms after turning stops -> verify Knob arc stamps fade completely back to idle!
    await docsPage.waitForTimeout(1500)
    shots.push({
      label: '2b. Settled Hero Preview (1500ms later: Knob MUST be clean idle — zero stuck 轰!)',
      img: `data:image/png;base64,${(await docsPage.locator('.ac-home__preview').screenshot({ type: 'png' })).toString('base64')}`,
    })

    // Shot 3: Playground idle (verify AcSpinner v2 with 4 upright 转 stamps + comic speed arcs!)
    const playgroundSection = docsPage.locator('.ac-home__playground').first()
    await playgroundSection.scrollIntoViewIfNeeded()
    await docsPage.waitForTimeout(200)
    shots.push({
      label: '3. Playground Overview (AcSpinner v2 4x 转 + Card + SlideConfirm)',
      img: `data:image/png;base64,${(await playgroundSection.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // Shot 4: Trigger AcResult handoff (`触发完成` at t=140ms) + Card tear (`撕毁` at t=220ms) + SlideConfirm (`Enter` at t=140ms)!
    const morphCell = docsPage.locator('.ac-home__play-cell').nth(1)
    await morphCell.locator('button', { hasText: '触发完成' }).click()
    await docsPage.waitForTimeout(120)
    shots.push({
      label: '4a. AcSpinner -> AcResult Handoff (t=120ms echo ring + 完成!! burst)',
      img: `data:image/png;base64,${(await morphCell.screenshot({ type: 'png' })).toString('base64')}`,
    })

    const tearCell = docsPage.locator('.ac-home__play-cell').nth(2)
    await tearCell.locator('button', { hasText: '撕毁' }).click()
    await docsPage.waitForTimeout(220)
    shots.push({
      label:
        '4b. AcCard TearSplit (t=220ms facsimile halves + 3-layer crack + 咔嚓!! + downward debris)',
      img: `data:image/png;base64,${(await tearCell.screenshot({ type: 'png' })).toString('base64')}`,
    })

    const slideCell = docsPage.locator('.ac-home__play-cell').nth(3)
    const slideThumb = slideCell.locator('.ac-slide-confirm__thumb')
    await slideThumb.focus()
    await slideThumb.press('Enter')
    await docsPage.waitForTimeout(180)
    shots.push({
      label: '4c. AcSlideConfirm Lock (t=180ms zero-bounce lock + 咔锵!! + puff)',
      img: `data:image/png;base64,${(await slideCell.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // Shot 5: Verify badge stays red in `单色` preset!
    await docsPage.evaluate(() => window.scrollTo(0, 0))
    await docsPage.waitForTimeout(120)
    await docsPage.locator('.ac-home__segmented-wrap button', { hasText: '单色' }).click()
    await docsPage.waitForTimeout(200)
    const badgeColorMono = await docsPage.evaluate(() => {
      const el = document.querySelector('.ac-home__actions .ac-badge__content')
      return el ? getComputedStyle(el).backgroundColor : 'missing'
    })
    shots.push({
      label: `5. Mono Preset (badge MUST stay red: ${badgeColorMono})`,
      img: `data:image/png;base64,${(await docsPage.locator('.ac-home__actions').screenshot({ type: 'png' })).toString('base64')}`,
    })

    await docsCtx.close()

    const docsSheet = await browser.newPage({
      viewport: { width: 1280, height: 1200 },
      deviceScaleFactor: 1,
    })
    const cards = shots
      .map((s) => `<div class="card"><div class="hdr">${s.label}</div><img src="${s.img}" /></div>`)
      .join('')
    await docsSheet.setContent(
      `<!doctype html><html><head><meta charset="utf-8" /><style>
        body { margin:0; padding:20px; background:#0f1117; color:#f4f6fa; font-family:"HarmonyOS Sans SC","Microsoft YaHei UI",system-ui,sans-serif; }
        h1 { margin:0 0 14px; font-size:20px; }
        .card { margin-bottom:20px; border:2px solid #334155; background:#171a23; border-radius:8px; padding:12px; }
        .hdr { font-size:13px; font-weight:700; margin-bottom:8px; }
        img { display:block; max-width:100%; height:auto; border-radius:4px; }
      </style></head><body><h1>Live Docs Interactive Verification (apps/docs — Round 2)</h1>${cards}</body></html>`,
      { waitUntil: 'load' },
    )
    const docsOut = join(OUT_DIR, 'docs-home-live.png')
    await docsSheet.screenshot({ path: docsOut, fullPage: true })
    await docsSheet.close()
    writeFileSync(
      join(OUT_DIR, 'docs-home-live.meta.json'),
      JSON.stringify(
        { badgeColorDefault, badgeColorMono, generatedAt: new Date().toISOString() },
        null,
        2,
      ),
    )
    console.log(`✅ Generated live docs verification sheet: ${docsOut}`)
  } catch (err) {
    exitCode = 1
    console.error(err)
    if (serverLog) console.error('Server log:\n' + serverLog)
  } finally {
    await browser.close()
    killTree(pgProc)
    killTree(docsProc)
    await new Promise((r) => setTimeout(r, 400))
    process.exit(exitCode)
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
