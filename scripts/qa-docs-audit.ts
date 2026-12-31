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
  const port = 4187
  const baseUrl = `http://127.0.0.1:${port}`
  const proc = spawn(
    'pnpm',
    [
      '--filter',
      '@ace-comic/docs',
      'dev',
      '--port',
      String(port),
      '--host',
      '127.0.0.1',
      '--strictPort',
    ],
    { cwd: ROOT, shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'] },
  )
  const browser = await chromium.launch({ headless: true })
  let exitCode = 0

  try {
    await waitForServer(`${baseUrl}/`)
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    })
    const page = await ctx.newPage()
    const shots: { label: string; img: string }[] = []

    const dumpStyles = async (tag: string) => {
      const metrics = await page.evaluate(`(() => {
        const q = (sel) => {
          const el = document.querySelector(sel)
          if (!el) return null
          const cs = getComputedStyle(el)
          return { bg: cs.backgroundColor, color: cs.color, border: cs.border, overflowX: cs.overflowX, padding: cs.padding }
        }
        return {
          theme: document.documentElement.dataset.theme,
          htmlBg: getComputedStyle(document.documentElement).backgroundColor,
          bodyBg: getComputedStyle(document.body).backgroundColor,
          vpDocBg: getComputedStyle(document.querySelector('.vp-doc') || document.body).backgroundColor,
          sidebar: q('.VPSidebar'),
          navbar: q('.VPNavBar'),
          langBlock: q(".vp-doc div[class*='language-']"),
          pre: q('.vp-doc pre'),
          codeInline: q('.vp-doc :not(pre) > code'),
          table: q('.vp-doc table'),
          demo: q('.ac-doc-demo'),
          blockquote: q('.vp-doc blockquote'),
          hasHorizOverflow: document.documentElement.scrollWidth > window.innerWidth,
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          vpCodeBgVar: getComputedStyle(document.documentElement).getPropertyValue('--vp-code-block-bg'),
          vpBgVar: getComputedStyle(document.documentElement).getPropertyValue('--vp-c-bg'),
          vpBgAltVar: getComputedStyle(document.documentElement).getPropertyValue('--vp-c-bg-alt'),
          vpBgSoftVar: getComputedStyle(document.documentElement).getPropertyValue('--vp-c-bg-soft'),
          vpText1Var: getComputedStyle(document.documentElement).getPropertyValue('--vp-c-text-1'),
        }
      })()`)
      console.log(`[${tag}]`, JSON.stringify(metrics, null, 2))
    }

    // 1. /components/accordion (Light)
    await page.goto(`${baseUrl}/components/accordion`, { waitUntil: 'networkidle' })
    await dumpStyles('accordion-light')
    shots.push({
      label: '1. /components/accordion — LIGHT',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // 2. Scroll to API table
    await page.evaluate(() => window.scrollTo(0, 820))
    await page.waitForTimeout(100)
    shots.push({
      label: '2. /components/accordion — API Table LIGHT',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // 3. Toggle Dark mode on /components/accordion
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.locator('button.VPSwitchAppearance').first().click()
    await page.waitForTimeout(700)
    await dumpStyles('accordion-dark')
    shots.push({
      label: '3. /components/accordion — DARK',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // 4. /guide/getting-started — DARK
    await page.goto(`${baseUrl}/guide/getting-started`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(200)
    shots.push({
      label: '4. /guide/getting-started — DARK',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // 5. /components/impact-burst — DARK
    await page.goto(`${baseUrl}/components/impact-burst`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(200)
    shots.push({
      label: '5. /components/impact-burst — DARK',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // 6. Toggle back Light, inspect /components/knob
    await page.locator('button.VPSwitchAppearance').first().click()
    await page.waitForTimeout(700)
    await page.goto(`${baseUrl}/components/knob`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(200)
    const slider = page.locator('.ac-knob__dial').first()
    if (await slider.count()) {
      await slider.focus()
      await page.keyboard.press('End')
      await page.waitForTimeout(180)
    }
    shots.push({
      label: '6. /components/knob (End=100% interacting) — LIGHT',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // 7. /components/button — LIGHT
    await page.goto(`${baseUrl}/components/button`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(200)
    shots.push({
      label: '7. /components/button — LIGHT',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // 8. Check Home with AcKnob at 100% + Dark mode theme stamp (72px!)
    await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle' })
    await page.waitForSelector('.ac-home')
    const homeKnob = page.locator('.ac-home__preview .ac-knob__dial').first()
    if (await homeKnob.count()) {
      await homeKnob.focus()
      await page.keyboard.press('End')
      await page.waitForTimeout(160)
    }
    shots.push({
      label: '8. / Home Preview — AcKnob 100% enlarged 轰 / 轰!! — LIGHT',
      img: `data:image/png;base64,${(await page.locator('.ac-home__hero').screenshot({ type: 'png' })).toString('base64')}`,
    })
    await page.waitForTimeout(1300)
    await page.locator('button.VPSwitchAppearance').first().click()
    await page.waitForTimeout(600)
    shots.push({
      label: '9. / Home — DARK (unified navy navbar + 72px 唰──! · 暗夜切镜)',
      img: `data:image/png;base64,${(await page.screenshot({ type: 'png' })).toString('base64')}`,
    })

    // 10. Check /components/table to verify demo table is NOT polluted by prose table rules
    await page.goto(`${baseUrl}/components/table`, { waitUntil: 'networkidle' })
    await page.waitForTimeout(180)
    shots.push({
      label: '10. /components/table — DARK (demo table isolation check)',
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
      </style></head><body><h1>Docs Video-Readiness Visual Audit</h1>${cards}</body></html>`,
      { waitUntil: 'load' },
    )
    const outPath = join(OUT_DIR, 'docs-audit.png')
    await sheet.screenshot({ path: outPath, fullPage: true })
    await sheet.close()
    console.log(`✅ Audit saved: ${outPath}`)
  } catch (err) {
    exitCode = 1
    console.error(err)
  } finally {
    await browser.close()
    killTree(proc)
    await new Promise((r) => setTimeout(r, 400))
    process.exit(exitCode)
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
