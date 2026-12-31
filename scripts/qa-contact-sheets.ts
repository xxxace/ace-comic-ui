import { mkdirSync, writeFileSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { join, resolve } from 'node:path'
import { chromium } from 'playwright'

const ROOT = resolve(import.meta.dirname, '..')
const OUT_DIR = join(ROOT, '.qa-sheets')
mkdirSync(OUT_DIR, { recursive: true })

const BATCH_1_TS = [0, 33, 95, 220, 420, 620, 940, 1140, 1400] as const
const BATCH_2_TS = [0, 60, 180, 380, 620, 940, 1400] as const

interface LabRow {
  label: string
  theme: 'light' | 'dark'
  preset: 'default' | 'crimson' | 'cyber' | 'mono'
  locale: 'zh-CN' | 'en-US'
  target: string
  mode: 'g1' | 'g2'
}

const BATCH_1_ROWS: LabRow[] = [
  {
    label: 'Hero + SFX (Light / default)',
    theme: 'light',
    preset: 'default',
    locale: 'zh-CN',
    target: 'hero-sfx',
    mode: 'g1',
  },
  {
    label: 'Hero + SFX (Dark / default)',
    theme: 'dark',
    preset: 'default',
    locale: 'zh-CN',
    target: 'hero-sfx',
    mode: 'g1',
  },
  {
    label: 'Circle Result (Light / default)',
    theme: 'light',
    preset: 'default',
    locale: 'zh-CN',
    target: 'hero-circle',
    mode: 'g1',
  },
  {
    label: 'Hero (Light / crimson)',
    theme: 'light',
    preset: 'crimson',
    locale: 'zh-CN',
    target: 'hero-sfx',
    mode: 'g1',
  },
  {
    label: 'Hero (Dark / cyber)',
    theme: 'dark',
    preset: 'cyber',
    locale: 'en-US',
    target: 'hero-sfx',
    mode: 'g1',
  },
  {
    label: 'Hero (Light / mono)',
    theme: 'light',
    preset: 'mono',
    locale: 'zh-CN',
    target: 'hero-sfx',
    mode: 'g1',
  },
]

const BATCH_2_ROWS: LabRow[] = [
  {
    label: 'Knob MAX (Light / default)',
    theme: 'light',
    preset: 'default',
    locale: 'zh-CN',
    target: 'g2-knob',
    mode: 'g2',
  },
  {
    label: 'Knob MAX (Dark / default)',
    theme: 'dark',
    preset: 'default',
    locale: 'en-US',
    target: 'g2-knob',
    mode: 'g2',
  },
  {
    label: 'Spinner ↔ Result (Light)',
    theme: 'light',
    preset: 'default',
    locale: 'zh-CN',
    target: 'g2-spinner-result',
    mode: 'g2',
  },
  {
    label: 'Card Tear + Undo (Light)',
    theme: 'light',
    preset: 'default',
    locale: 'zh-CN',
    target: 'g2-card-tear',
    mode: 'g2',
  },
  {
    label: 'Card Tear + Undo (Dark)',
    theme: 'dark',
    preset: 'default',
    locale: 'en-US',
    target: 'g2-card-tear',
    mode: 'g2',
  },
]

async function waitForServer(url: string, timeoutMs = 15000): Promise<void> {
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
  throw new Error(`Timed out waiting for Vite server at ${url}`)
}

async function captureSheet(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  baseUrl: string,
  sheetName: string,
  title: string,
  subtitle: string,
  rows: LabRow[],
  timestamps: readonly number[],
) {
  const context = await browser.newContext({
    viewport: { width: 1400, height: 1120 },
    deviceScaleFactor: 2,
  })
  const page = await context.newPage()
  const capturedRows: { label: string; cells: string[]; overflowPx: number; cjkLeak: boolean }[] =
    []

  for (const row of rows) {
    const url = `${baseUrl}?tab=lab&theme=${row.theme}&preset=${row.preset}&locale=${row.locale}&motion=full#lab`
    await page.goto(url, { waitUntil: 'networkidle' })
    await page.waitForSelector(`[data-qa-target="${row.target}"]`)
    const target = page.locator(`[data-qa-target="${row.target}"]`)
    const cells: string[] = []
    let maxOverflow = 0
    let cjkLeak = false

    for (const ms of timestamps) {
      await page.evaluate(
        async ({ t, mode }) => {
          const lab = (
            window as Window & {
              acMotionLab?: {
                seekTo: (v: number) => Promise<void>
                triggerGate2At: (v: number) => Promise<void>
              }
            }
          ).acMotionLab
          if (!lab) return
          if (mode === 'g2') await lab.triggerGate2At(t)
          else await lab.seekTo(t)
        },
        { t: ms, mode: row.mode },
      )
      await page.waitForTimeout(30)
      const buf = await target.screenshot({ type: 'png' })
      cells.push(`data:image/png;base64,${buf.toString('base64')}`)

      const metrics = await page.evaluate(
        (sel) => ({
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          text: document.querySelector(`[data-qa-target="${sel}"]`)?.textContent ?? '',
        }),
        row.target,
      )
      if (metrics.overflow > maxOverflow) maxOverflow = metrics.overflow
      if (row.locale === 'en-US' && /[\u4e00-\u9fff]/.test(metrics.text)) cjkLeak = true
    }
    capturedRows.push({ label: row.label, cells, overflowPx: maxOverflow, cjkLeak })
  }

  await context.close()

  const width = Math.max(1820, 260 + timestamps.length * 206)
  const sheetPage = await browser.newPage({
    viewport: { width, height: 1200 },
    deviceScaleFactor: 1,
  })
  const headers = timestamps.map((t) => `<th>${t}ms</th>`).join('')
  const bodyRows = capturedRows
    .map(
      (r) => `
    <tr>
      <td class="lbl">
        <div>${r.label}</div>
        <div class="meta">overflow: ${r.overflowPx}px · en-US CJK: ${r.cjkLeak ? 'FAIL' : '0'}</div>
      </td>
      ${r.cells.map((src) => `<td><img src="${src}" /></td>`).join('')}
    </tr>`,
    )
    .join('')

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { margin: 0; padding: 20px; background: #0f1117; color: #f4f6fa; font-family: "HarmonyOS Sans SC", "Microsoft YaHei UI", system-ui, sans-serif; }
    h1 { margin: 0 0 6px; font-size: 20px; }
    p { margin: 0 0 14px; font-size: 13px; color: #94a3b8; }
    table { border-collapse: collapse; width: 100%; background: #171a23; border: 2px solid #334155; }
    th, td { border: 1px solid #334155; padding: 4px; text-align: center; vertical-align: middle; }
    th { font-size: 12px; font-family: ui-monospace, monospace; background: #222634; padding: 6px; }
    td.lbl { text-align: left; width: 220px; padding: 8px 10px; font-size: 12px; font-weight: 700; background: #171a23; }
    td.lbl .meta { margin-top: 4px; font-size: 11px; color: #94a3b8; font-weight: 400; font-family: ui-monospace, monospace; }
    img { display: block; width: 196px; height: auto; border-radius: 4px; }
  </style>
</head>
<body>
  <h1>${title}</h1>
  <p>${subtitle}</p>
  <table>
    <thead><tr><th>Scenario</th>${headers}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`

  const outPng = join(OUT_DIR, `${sheetName}.png`)
  await sheetPage.setContent(html, { waitUntil: 'load' })
  await sheetPage.screenshot({ path: outPng, fullPage: true })
  await sheetPage.close()
  writeFileSync(
    join(OUT_DIR, `${sheetName}.meta.json`),
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        rows: capturedRows.map((r) => ({
          label: r.label,
          overflowPx: r.overflowPx,
          cjkLeak: r.cjkLeak,
        })),
      },
      null,
      2,
    ),
  )
  console.log(`✅ Generated contact sheet: ${outPng}`)
}

async function run() {
  const only = process.argv[2]
  const port = 4181
  const baseUrl = `http://127.0.0.1:${port}/`
  const devProc = spawn(
    'pnpm',
    [
      '--filter',
      '@ace-comic/playground',
      'dev',
      '--port',
      String(port),
      '--host',
      '127.0.0.1',
      '--strictPort',
      '--bypass-lock',
    ],
    {
      cwd: ROOT,
      shell: process.platform === 'win32',
      stdio: ['ignore', 'pipe', 'pipe'],
    },
  )
  let serverLog = ''
  devProc.stdout?.on('data', (chunk) => {
    serverLog += chunk.toString()
  })
  devProc.stderr?.on('data', (chunk) => {
    serverLog += chunk.toString()
  })

  const browser = await chromium.launch({ headless: true })
  let exitCode = 0
  try {
    await waitForServer(baseUrl)
    if (!only || only === 'g1') {
      await captureSheet(
        browser,
        baseUrl,
        'batch-1-core',
        'Gate 1 Contact Sheet — batch-1-core (Restrained Manga Burst)',
        'Keyframes: 0ms (flash) · 33ms (ignition) · 95ms (peak) · 220ms (boil) · 420ms (blow-off) · 620ms (smoke hold) · 940ms (ring morph) · 1140ms (SFX grey-out) · 1400ms (settled)',
        BATCH_1_ROWS,
        BATCH_1_TS,
      )
    }
    if (!only || only === 'g2') {
      await captureSheet(
        browser,
        baseUrl,
        'batch-2-containers',
        'Gate 2 Contact Sheet — batch-2-containers (Knob / Spinner ↔ Result / Card Tear)',
        'Keyframes: 0ms · 60ms · 180ms · 380ms · 620ms · 940ms · 1400ms',
        BATCH_2_ROWS,
        BATCH_2_TS,
      )
    }
    if (!only || only === 'g3') {
      const denseCtx = await browser.newContext({
        viewport: { width: 1280, height: 960 },
        deviceScaleFactor: 1.5,
      })
      const densePage = await denseCtx.newPage()
      const combos: { label: string; theme: 'light' | 'dark'; locale: 'zh-CN' | 'en-US' }[] = [
        { label: 'Dense 10-Control (Light / zh-CN)', theme: 'light', locale: 'zh-CN' },
        { label: 'Dense 10-Control (Dark / en-US)', theme: 'dark', locale: 'en-US' },
      ]
      const denseRows: { label: string; img: string; overflow: number; cjkLeak: boolean }[] = []
      for (const c of combos) {
        await densePage.goto(
          `${baseUrl}?tab=lab&theme=${c.theme}&locale=${c.locale}&motion=full#lab`,
          { waitUntil: 'networkidle' },
        )
        await densePage.waitForSelector('[data-qa-target="g3-dense"]')
        const target = densePage.locator('[data-qa-target="g3-dense"]')
        const buf = await target.screenshot({ type: 'png' })
        const metrics = await densePage.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          text: document.querySelector('[data-qa-target="g3-dense"]')?.textContent ?? '',
        }))
        denseRows.push({
          label: c.label,
          img: `data:image/png;base64,${buf.toString('base64')}`,
          overflow: metrics.overflow,
          cjkLeak: c.locale === 'en-US' && /[\u4e00-\u9fff]/.test(metrics.text),
        })
      }
      await denseCtx.close()
      const sheetPage = await browser.newPage({
        viewport: { width: 1400, height: 1000 },
        deviceScaleFactor: 1,
      })
      const body = denseRows
        .map(
          (r) => `
        <div class="block">
          <div class="hdr">${r.label} <span>overflow: ${r.overflow}px · en-US CJK: ${r.cjkLeak ? 'FAIL' : '0'}</span></div>
          <img src="${r.img}" />
        </div>`,
        )
        .join('')
      await sheetPage.setContent(
        `<!doctype html><html><head><meta charset="utf-8" /><style>
        body { margin:0; padding:20px; background:#0f1117; color:#f4f6fa; font-family: system-ui, sans-serif; }
        h1 { margin:0 0 12px; font-size:20px; }
        .block { margin-bottom:20px; border:2px solid #334155; background:#171a23; padding:12px; border-radius:8px; }
        .hdr { font-size:13px; font-weight:700; margin-bottom:8px; display:flex; justify-content:space-between; }
        .hdr span { font-family: ui-monospace, monospace; color:#94a3b8; font-weight:400; }
        img { display:block; width:100%; height:auto; border-radius:4px; }
      </style></head><body><h1>Gate 3 Contact Sheet — batch-3-dense (Wave 2 Feedback + 10-Control Stress Test)</h1>${body}</body></html>`,
        { waitUntil: 'load' },
      )
      const outPng = join(OUT_DIR, 'batch-3-dense.png')
      await sheetPage.screenshot({ path: outPng, fullPage: true })
      await sheetPage.close()
      console.log(`✅ Generated contact sheet: ${outPng}`)
    }
  } catch (err) {
    exitCode = 1
    console.error(err)
    if (serverLog) console.error('Vite log:\n' + serverLog)
  } finally {
    await browser.close()
    if (process.platform === 'win32' && devProc.pid) {
      spawn('taskkill', ['/pid', String(devProc.pid), '/T', '/F'], { stdio: 'ignore' })
    } else {
      devProc.kill('SIGTERM')
    }
    await new Promise((r) => setTimeout(r, 300))
    process.exit(exitCode)
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
