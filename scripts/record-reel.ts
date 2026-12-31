/**
 * Records 9:16 (1080x1920, 30fps H.264) TikTok / Douyin video clips from the
 * live Playground ReelStage (?mode=reel&record=1), built VitePress docs, and
 * GitHub repository page (with clean fallback if offline).
 *
 * Outputs (gitignored under .qa-sheets/reel/):
 *   01-hook.mp4 ... 09-cta.mp4, preview-all.mp4, final-with-sfx.mp4,
 *   preview-sfx-only.mp4, events.json, cover-1080x1920.png, qa-contact-sheet.png
 *
 * Usage: tsx scripts/record-reel.ts
 * Requires: ffmpeg on PATH and `pnpm docs:build` already run.
 */
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { chromium, type BrowserContext, type CDPSession, type Page } from 'playwright'
import { generateReelAudio } from './gen-reel-audio'

const ROOT = resolve(import.meta.dirname, '..')
const DOCS_DIST = join(ROOT, 'apps', 'docs', '.vitepress', 'dist')
const OUT_DIR = join(ROOT, '.qa-sheets', 'reel')
const FRAMES_ROOT = join(OUT_DIR, '_frames')
const PG_PORT = 4193
const DOCS_PORT = 4194
const DOCS_BASE = '/ace-comic-ui/'
const PG_URL = `http://127.0.0.1:${PG_PORT}/?mode=reel&record=1`
const DOCS_URL = `http://127.0.0.1:${DOCS_PORT}${DOCS_BASE.replace(/\/$/, '')}`
const GITHUB_URL = 'https://github.com/xxxace/ace-comic-ui'

const hasFfmpeg = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' }).status === 0
if (!hasFfmpeg) {
  console.error('ffmpeg is required on PATH to encode MP4 clips.')
  process.exit(1)
}
if (!existsSync(DOCS_DIST)) {
  console.error('Missing apps/docs build. Run `pnpm docs:build` before recording.')
  process.exit(1)
}

mkdirSync(OUT_DIR, { recursive: true })
rmSync(FRAMES_ROOT, { recursive: true, force: true })
mkdirSync(FRAMES_ROOT, { recursive: true })

interface ReelStatePatch {
  scene?: string
  theme?: 'light' | 'dark'
  preset?: 'default' | 'crimson' | 'cyber' | 'mono'
  headline?: string
  subline?: string
  coverBadge?: boolean
  slideConfirmed?: boolean
  cardTorn?: boolean
  liked?: boolean
  likeCount?: number
  switchOn?: boolean
  rating?: number
  knobVal?: number
  voiceOn?: boolean
  progressVal?: number
  resultMode?: 'spinner' | 'result' | 'dialog'
  dialogOpen?: boolean
}

interface FrameRecord {
  path: string
  timeMs: number
}

const toPosix = (p: string) => p.replaceAll('\\', '/')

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
        reject(new Error(`Timed out waiting for server at ${url}`))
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

async function setReel(page: Page, patch: ReelStatePatch): Promise<void> {
  await page.evaluate((next) => {
    const win = window as unknown as {
      acReel?: { setState: (p: ReelStatePatch) => void }
    }
    win.acReel?.setState(next)
  }, patch)
}

async function resetReel(page: Page): Promise<void> {
  await page.evaluate(() => {
    const win = window as unknown as { acReel?: { reset: () => void } }
    win.acReel?.reset()
  })
}

interface CaptureOptions {
  /** Optional 1080x1920 inked desktop browser-frame backdrop PNG. When set, the PC capture is masked to the inner rounded corners and overlaid inside the window slot. */
  backdropPng?: string
  maskPng?: string
  overlayRect?: { x: number; y: number; w: number; h: number }
}

async function captureClip(
  context: BrowserContext,
  page: Page,
  clipName: string,
  durationMs: number,
  choreograph: () => Promise<void>,
  options?: CaptureOptions,
): Promise<string> {
  const dir = join(FRAMES_ROOT, clipName)
  mkdirSync(dir, { recursive: true })

  // Take an anchor frame right at t = 0 so the clip never starts blank/late.
  const frames: FrameRecord[] = []
  let idx = 0
  const startTs = performance.now()
  const writeFrame = (buf: Buffer, relMs: number) => {
    const filePath = join(dir, `f-${String(idx).padStart(5, '0')}.png`)
    idx += 1
    writeFileSync(filePath, buf)
    frames.push({ path: filePath, timeMs: relMs })
  }

  const initialPng = await page.screenshot({ type: 'png', animations: 'allow' })
  writeFrame(initialPng, 0)

  const cdp: CDPSession = await context.newCDPSession(page)
  let recording = true
  const pendingWrites: Promise<void>[] = []

  cdp.on('Page.screencastFrame', (event) => {
    const ack = cdp.send('Page.screencastFrameAck', { sessionId: event.sessionId }).catch(() => {})
    pendingWrites.push(ack)
    if (!recording) return
    const relMs = Math.max(0, performance.now() - startTs)
    const buf = Buffer.from(event.data, 'base64')
    writeFrame(buf, relMs)
  })

  await cdp.send('Page.startScreencast', {
    format: 'png',
    maxWidth: 1280,
    maxHeight: 1920,
    everyNthFrame: 1,
  })

  await choreograph()

  const elapsed = performance.now() - startTs
  if (elapsed < durationMs) {
    await page.waitForTimeout(Math.ceil(durationMs - elapsed))
  }

  recording = false
  await cdp.send('Page.stopScreencast').catch(() => {})
  await Promise.all(pendingWrites)
  await cdp.detach().catch(() => {})

  // Ensure the end frame is captured accurately at durationMs.
  const finalPng = await page.screenshot({ type: 'png', animations: 'allow' })
  writeFrame(finalPng, durationMs)

  // Sample captured frames onto an exact constant-30fps timeline (zero dropped/truncated holds).
  const fps = 30
  const totalFrames = Math.round((durationMs / 1000) * fps)
  const frameDuration = (1 / fps).toFixed(6)
  const concatLines: string[] = []
  let ptr = 0
  for (let k = 0; k < totalFrames; k += 1) {
    const tMs = (k / fps) * 1000
    while (ptr + 1 < frames.length && frames[ptr + 1]!.timeMs <= tMs) {
      ptr += 1
    }
    concatLines.push(`file '${toPosix(frames[ptr]!.path)}'`)
    concatLines.push(`duration ${frameDuration}`)
  }
  const tailFrame = frames[Math.min(ptr, frames.length - 1)]!
  concatLines.push(`file '${toPosix(tailFrame.path)}'`)

  const concatPath = join(dir, 'frames.txt')
  writeFileSync(concatPath, `${concatLines.join('\n')}\n`)

  const outMp4 = join(OUT_DIR, `${clipName}.mp4`)
  const targetSec = (durationMs / 1000).toFixed(3)
  const ffArgs =
    options?.backdropPng && options?.maskPng && options?.overlayRect
      ? [
          '-hide_banner',
          '-loglevel',
          'error',
          '-y',
          '-loop',
          '1',
          '-i',
          options.backdropPng,
          '-f',
          'concat',
          '-safe',
          '0',
          '-i',
          concatPath,
          '-loop',
          '1',
          '-i',
          options.maskPng,
          '-filter_complex',
          `[1:v]scale=${options.overlayRect.w}:${options.overlayRect.h}:flags=lanczos,format=rgba[pc];[2:v]format=gray[msk];[pc][msk]alphamerge[masked];[0:v][masked]overlay=${options.overlayRect.x}:${options.overlayRect.y}:shortest=1,format=yuv420p[out]`,
          '-map',
          '[out]',
          '-r',
          String(fps),
          '-frames:v',
          String(totalFrames),
          '-c:v',
          'libx264',
          '-crf',
          '16',
          '-preset',
          'medium',
          '-movflags',
          '+faststart',
          outMp4,
        ]
      : [
          '-hide_banner',
          '-loglevel',
          'error',
          '-y',
          '-f',
          'concat',
          '-safe',
          '0',
          '-i',
          concatPath,
          '-vf',
          'scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=#0F1117,format=yuv420p',
          '-r',
          String(fps),
          '-frames:v',
          String(totalFrames),
          '-c:v',
          'libx264',
          '-crf',
          '17',
          '-preset',
          'medium',
          '-movflags',
          '+faststart',
          outMp4,
        ]
  const ff = spawnSync('ffmpeg', ffArgs, { stdio: 'inherit' })
  if (ff.status !== 0) throw new Error(`ffmpeg failed encoding ${clipName}.mp4`)
  console.log(`[reel] ${clipName}.mp4 (${frames.length} captured frames -> ${targetSec}s @ 30fps)`)
  return outMp4
}

async function waitFonts(page: Page): Promise<void> {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(250)
}

/**
 * Renders a razor-sharp 1080x1920 vertical comic frame backdrop with a centered
 * PC desktop browser window cutout (1008x630 = exact 1280x800 16:10 ratio).
 */
async function renderDesktopFrameBackdrop(
  browser: Awaited<ReturnType<typeof chromium.launch>>,
  outPng: string,
  maskPng: string,
  meta: {
    step: string
    headline: string
    subline: string
    url: string
    pill: string
    accentHex: string
    shadowHex: string
  },
): Promise<{ x: number; y: number; w: number; h: number }> {
  const ctx = await browser.newContext({
    viewport: { width: 540, height: 960 },
    deviceScaleFactor: 2,
    locale: 'zh-CN',
  })
  const p = await ctx.newPage()
  await p.setContent(`<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body {
    width: 540px; height: 960px; overflow: hidden;
    background: #0F1117;
    color: #F4F6FA;
    font-family: "Inter", "HarmonyOS Sans SC", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif;
  }
  .bg {
    position: relative; width: 540px; height: 960px;
    padding: 86px 16px 180px 16px;
    display: flex; flex-direction: column; align-items: center;
    background:
      radial-gradient(circle at 82% 16%, ${meta.accentHex}22 0%, transparent 44%),
      repeating-conic-gradient(from 0deg at 50% 48%, ${meta.accentHex}0D 0deg 4deg, transparent 4deg 18deg),
      #0F1117;
  }
  .top {
    width: 476px; display: flex; align-items: center; justify-content: space-between;
    margin-bottom: 24px;
  }
  .brand {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 6px 14px; border: 2px solid #F4F6FA; border-radius: 999px;
    background: #171A23; box-shadow: 2px 2px 0 0 #64748B;
    font-size: 13px; font-weight: 800;
  }
  .dot {
    width: 9px; height: 9px; border-radius: 50%;
    background: ${meta.accentHex}; border: 1.5px solid #F4F6FA;
  }
  .counter {
    font-family: ui-monospace, Consolas, monospace;
    font-size: 13px; font-weight: 700; color: #C6CFDE;
  }
  .head {
    text-align: center; margin-bottom: 34px; padding: 0 12px;
  }
  .head h1 {
    font-size: 32px; line-height: 1.15; font-weight: 900; letter-spacing: -0.02em;
    margin-bottom: 10px;
  }
  .head p {
    font-size: 15px; font-weight: 600; color: #C6CFDE;
  }
  .win {
    position: absolute; left: 16px; top: 294px;
    width: 508px; height: 352px;
    border: 2.5px solid #F4F6FA;
    border-radius: 14px;
    background: #171A23;
    box-shadow: 6px 6px 0 0 ${meta.shadowHex};
    overflow: hidden;
  }
  .bar {
    height: 33px; padding: 0 12px;
    display: flex; align-items: center; gap: 10px;
    border-bottom: 2px solid #F4F6FA;
    background: #222634;
  }
  .lights { display: flex; gap: 6px; }
  .lights span {
    width: 9px; height: 9px; border-radius: 50%;
    border: 1.5px solid #0D0E14;
  }
  .l-r { background: #FB7185; }
  .l-y { background: #F59E0B; }
  .l-g { background: #34D399; }
  .url {
    flex: 1; height: 20px; border-radius: 999px;
    border: 1.5px solid #64748B; background: #0F1117;
    color: #E2E8F0; font-family: ui-monospace, Consolas, monospace;
    font-size: 11px; font-weight: 600;
    display: flex; align-items: center; justify-content: center;
    padding: 0 10px; overflow: hidden; white-space: nowrap;
  }
  .slot { width: 503px; height: 314px; background: #0F1117; }
  .pill {
    position: absolute; left: 50%; top: 678px; transform: translateX(-50%);
    padding: 7px 16px; border: 2px solid #F4F6FA; border-radius: 999px;
    background: #171A23; box-shadow: 3px 3px 0 0 ${meta.shadowHex};
    font-size: 13px; font-weight: 800; color: #F4F6FA; white-space: nowrap;
  }
  .foot {
    position: absolute; left: 0; right: 0; bottom: 182px;
    text-align: center; font-size: 12px; font-weight: 700; color: #94A3B8;
  }
</style>
</head>
<body>
  <div class="bg">
    <div class="top">
      <div class="brand"><span class="dot"></span><span>ace-comic-ui</span></div>
      <span class="counter">${meta.step}</span>
    </div>
    <div class="head">
      <h1>${meta.headline}</h1>
      <p>${meta.subline}</p>
    </div>
    <div class="win">
      <div class="bar">
        <div class="lights"><span class="l-r"></span><span class="l-y"></span><span class="l-g"></span></div>
        <div class="url">${meta.url}</div>
      </div>
      <div class="slot"></div>
    </div>
    <div class="pill">${meta.pill}</div>
    <div class="foot">Vue 3.5+ · TypeScript · @layer CSS</div>
  </div>
</body>
</html>`)
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(120)
  await p.screenshot({ path: outPng, type: 'png' })
  const slotBox = await p.locator('.slot').boundingBox()
  await ctx.close()

  // Measure exact 2x inner slot rect and render a matching rounded-bottom alpha mask
  // so FFmpeg clips the overlaid PC capture strictly inside the window's inner rounded border.
  const x = Math.round((slotBox?.x ?? 18.5) * 2)
  const y = Math.round((slotBox?.y ?? 329.5) * 2)
  const w = Math.round((slotBox?.width ?? 503) * 2)
  const h = Math.round((slotBox?.height ?? 314) * 2)
  const evenW = w % 2 === 0 ? w : w - 1
  const evenH = h % 2 === 0 ? h : h - 1

  const maskCtx = await browser.newContext({
    viewport: { width: evenW, height: evenH },
    deviceScaleFactor: 1,
  })
  const mp = await maskCtx.newPage()
  await mp.setContent(
    `<!doctype html><html><head><meta charset="utf-8" /><style>*{margin:0;padding:0;}html,body{width:${evenW}px;height:${evenH}px;background:#000;overflow:hidden;}.r{width:${evenW}px;height:${evenH}px;background:#fff;border-radius:0 0 22px 22px;}</style></head><body><div class="r"></div></body></html>`,
  )
  await mp.screenshot({ path: maskPng, type: 'png' })
  await maskCtx.close()

  return { x, y, w: evenW, h: evenH }
}

async function smoothScroll(page: Page, fromY: number, toY: number, durationMs: number): Promise<void> {
  const steps = Math.max(8, Math.round(durationMs / 33))
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps
    // easeInOutCubic
    const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
    const y = fromY + (toY - fromY) * eased
    await page.evaluate((pos) => window.scrollTo(0, pos), y)
    await page.waitForTimeout(durationMs / steps)
  }
}

async function dragSlideConfirm(page: Page): Promise<void> {
  const thumb = page.locator('.ac-slide-confirm__thumb').first()
  const shell = page.locator('.ac-slide-confirm__shell').first()
  const thumbBox = await thumb.boundingBox()
  const shellBox = await shell.boundingBox()
  if (!thumbBox || !shellBox) return
  const startX = thumbBox.x + thumbBox.width / 2
  const startY = thumbBox.y + thumbBox.height / 2
  const endX = shellBox.x + shellBox.width - thumbBox.width / 2 - 2
  await page.mouse.move(startX, startY)
  await page.mouse.down()
  const steps = 16
  for (let i = 1; i <= steps; i += 1) {
    await page.mouse.move(startX + ((endX - startX) * i) / steps, startY)
    await page.waitForTimeout(28)
  }
  await page.mouse.up()
}

/**
 * Real pointer drag clockwise around `.ac-knob__dial` so AcKnob transitions
 * `sfxPhase` to `'interacting'` and pops every `轰` arc stamp step-by-step
 * (1 -> 2 -> 3 -> 4 + red `轰!!` burst at MAX), matching the docs homepage.
 */
async function dragKnobClockwise(
  page: Page,
  onStep?: (stepIdx: number) => void,
  onMax?: () => void,
): Promise<void> {
  const dial = page.locator('[data-reel-knob] .ac-knob__dial, .ac-knob__dial').first()
  const box = await dial.boundingBox()
  if (!box) return
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  const r = box.width * 0.42
  const pointAtDeg = (deg: number) => {
    const rad = ((deg - 90) * Math.PI) / 180
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
  }

  // Angles correspond to ~20% -> ~40% -> ~62% -> ~80% -> ~96% on [-135deg, +135deg].
  const stops = [-80, -25, 32, 82, 128]
  const first = pointAtDeg(stops[0]!)
  await page.mouse.move(first.x, first.y)
  await page.mouse.down()
  await page.waitForTimeout(160)

  for (let i = 1; i < stops.length; i += 1) {
    const fromDeg = stops[i - 1]!
    const toDeg = stops[i]!
    const subSteps = 6
    for (let s = 1; s <= subSteps; s += 1) {
      const p = pointAtDeg(fromDeg + ((toDeg - fromDeg) * s) / subSteps)
      await page.mouse.move(p.x, p.y)
      await page.waitForTimeout(35)
    }
    onStep?.(i - 1)
    if (i === stops.length - 1) {
      onMax?.()
    }
    // Capture a close-up QA proof frame when the 3rd `轰` stamp is live!
    if (i === 3) {
      await page.screenshot({ path: join(OUT_DIR, 'qa-knob-steps.png'), type: 'png' })
    }
    await page.waitForTimeout(260)
  }
  await page.mouse.up()
}

async function recordClips(): Promise<void> {
  const isWin = process.platform === 'win32'
  const pnpmBin = isWin ? 'cmd.exe' : 'pnpm'
  const pnpmArgs = (args: string[]) => (isWin ? ['/c', 'pnpm', ...args] : args)
  const pgProc = spawn(
    pnpmBin,
    pnpmArgs([
      '--filter',
      '@ace-comic/playground',
      'dev',
      '--port',
      String(PG_PORT),
      '--host',
      '127.0.0.1',
      '--strictPort',
    ]),
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
  )
  const docsProc = spawn(
    pnpmBin,
    pnpmArgs([
      '--filter',
      '@ace-comic/docs',
      'preview',
      '--port',
      String(DOCS_PORT),
      '--host',
      '127.0.0.1',
      '--strictPort',
    ]),
    { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'] },
  )

  const browser = await chromium.launch({ headless: true })
  const clipPaths: string[] = []

  try {
    await Promise.all([waitForServer(`http://127.0.0.1:${PG_PORT}/`), waitForServer(`${DOCS_URL}/`)])

    const context = await browser.newContext({
      viewport: { width: 540, height: 960 },
      deviceScaleFactor: 2,
      locale: 'zh-CN',
      reducedMotion: 'no-preference',
    })
    const page = await context.newPage()
    await page.goto(PG_URL, { waitUntil: 'networkidle' })
    await waitFonts(page)

    // 01-hook (2.8s): Immediate millisecond-1 comic impact burst
    await resetReel(page)
    await setReel(page, { scene: 'hook', theme: 'light', preset: 'default' })
    await page.waitForTimeout(150)
    clipPaths.push(
      await captureClip(context, page, '01-hook', 2800, async () => {
        await page.waitForTimeout(120)
        await page.locator('[data-reel-btn="hook"]').click()
        await page.waitForTimeout(1500)
        await page.locator('[data-reel-btn="hook"]').click()
      }),
    )

    // Cover image (1080x1920 PNG): peak burst frame with bold cover badge
    await resetReel(page)
    await setReel(page, {
      scene: 'hook',
      theme: 'light',
      preset: 'default',
      coverBadge: true,
      headline: '漫画风 Vue 组件库',
      subline: '60 个组件 · 网点 · 拟声词 · 状态机动效',
    })
    await page.waitForTimeout(180)
    await page.locator('[data-reel-btn="hook"]').click()
    await page.waitForTimeout(210)
    await page.screenshot({ path: join(OUT_DIR, 'cover-1080x1920.png'), type: 'png' })
    console.log('[reel] cover-1080x1920.png saved')

    // 02-brand (2.6s): OLED dark polarity reveal + arc-stamp SFX
    await resetReel(page)
    await setReel(page, { scene: 'brand', theme: 'dark', preset: 'default' })
    clipPaths.push(
      await captureClip(context, page, '02-brand', 2600, async () => {
        await page.waitForTimeout(1150)
        await setReel(page, { preset: 'cyber' })
      }),
    )

    // 03-slide-tear (4.2s): Slide confirm drag + Card sawtooth tear
    let slideConfirmRelSec = 0.72
    let cardTearRelSec = 2.02
    await resetReel(page)
    await setReel(page, { scene: 'slide-tear', theme: 'light', preset: 'crimson' })
    await page.waitForTimeout(180)
    clipPaths.push(
      await captureClip(context, page, '03-slide-tear', 4200, async () => {
        const t0 = performance.now()
        await page.waitForTimeout(260)
        await dragSlideConfirm(page)
        slideConfirmRelSec = (performance.now() - t0) / 1000
        await page.waitForTimeout(850)
        cardTearRelSec = (performance.now() - t0) / 1000
        await page.locator('[data-reel-btn="tear"]').click()
      }),
    )

    // 04-controls (4.5s): Like, switch, rating, real AcKnob pointer drag (step-by-step `轰`), voice pulse, progress charge
    let likeRelSec = 0.25
    let switchRelSec = 0.65
    let knobStartRelSec = 1.05
    const knobStepOffsetsSec: number[] = []
    let knobMaxRelSec = 2.7
    let progressFullRelSec = 3.2
    await resetReel(page)
    await setReel(page, { scene: 'controls', theme: 'light', preset: 'default', knobVal: 20 })
    await page.waitForTimeout(180)
    clipPaths.push(
      await captureClip(context, page, '04-controls', 4500, async () => {
        const t0 = performance.now()
        await page.waitForTimeout(220)
        likeRelSec = (performance.now() - t0) / 1000
        await page.locator('[data-reel-btn="like"]').click()
        await page.waitForTimeout(300)
        switchRelSec = (performance.now() - t0) / 1000
        await page.locator('[data-reel-btn="switch"]').click()
        await page.waitForTimeout(260)
        await setReel(page, { rating: 5, voiceOn: true, progressVal: 66 })
        knobStartRelSec = (performance.now() - t0) / 1000
        await dragKnobClockwise(
          page,
          () => {
            knobStepOffsetsSec.push((performance.now() - t0) / 1000 - knobStartRelSec)
          },
          () => {
            knobMaxRelSec = (performance.now() - t0) / 1000
          },
        )
        await page.waitForTimeout(240)
        progressFullRelSec = (performance.now() - t0) / 1000
        await setReel(page, { progressVal: 100 })
      }),
    )

    // 05-result-dialog (3.8s): Spinner -> Hero Result -> Speech Bubbles -> Dialog
    let resultRelSec = 0.68
    let dialogOpenRelSec = 2.38
    await resetReel(page)
    await setReel(page, { scene: 'result-dialog', theme: 'dark', preset: 'cyber', resultMode: 'spinner' })
    await page.waitForTimeout(120)
    clipPaths.push(
      await captureClip(context, page, '05-result-dialog', 3800, async () => {
        const t0 = performance.now()
        await page.waitForTimeout(680)
        resultRelSec = (performance.now() - t0) / 1000
        await setReel(page, { resultMode: 'result' })
        await page.waitForTimeout(1150)
        await setReel(page, { resultMode: 'dialog' })
        await page.waitForTimeout(550)
        dialogOpenRelSec = (performance.now() - t0) / 1000
        await setReel(page, { dialogOpen: true })
      }),
    )

    // 06-themes (4.0s): 4 presets x dark mode rapid beat switch
    await resetReel(page)
    await setReel(page, { scene: 'themes', theme: 'light', preset: 'default' })
    await page.waitForTimeout(120)
    clipPaths.push(
      await captureClip(context, page, '06-themes', 4000, async () => {
        await page.waitForTimeout(750)
        await setReel(page, { theme: 'light', preset: 'crimson' })
        await page.waitForTimeout(750)
        await setReel(page, { theme: 'dark', preset: 'cyber' })
        await page.waitForTimeout(750)
        await setReel(page, { theme: 'light', preset: 'mono' })
        await page.waitForTimeout(750)
        await setReel(page, { theme: 'dark', preset: 'default' })
      }),
    )

    // 07-docs (5.4s): REAL PC DESKTOP (1280x800) docs homepage framed inside inked browser window!
    // Switches theme presets -> dark mode -> scrolls homepage top-to-bottom -> clicks 快速开始 burst -> lands on Quick Start!
    const docsBackdrop = join(FRAMES_ROOT, 'backdrop-docs.png')
    const docsMask = join(FRAMES_ROOT, 'mask-docs.png')
    const docsRect = await renderDesktopFrameBackdrop(browser, docsBackdrop, docsMask, {
      step: '07 / 08',
      headline: '在线文档首页实录',
      subline: '切换主题色 · 全页浏览 · 一键快速开始',
      url: 'xxxace.github.io/ace-comic-ui',
      pill: 'PC 端实录 · 60 个组件 + llms.txt',
      accentHex: '#60A5FA',
      shadowHex: '#60A5FA',
    })
    const docsCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
      locale: 'zh-CN',
      colorScheme: 'light',
      reducedMotion: 'no-preference',
    })
    await docsCtx.addInitScript(() => {
      localStorage.setItem('vitepress-theme-appearance', 'light')
      localStorage.setItem('ac-docs-mood', 'comic')
    })
    const docsPage = await docsCtx.newPage()
    await docsPage.goto(`${DOCS_URL}/`, { waitUntil: 'networkidle' })
    await waitFonts(docsPage)

    const docsPresetClicksSec: number[] = []
    let docsDarkToggleSec = 23.3
    let docsStartBurstSec = 25.9
    clipPaths.push(
      await captureClip(
        docsCtx,
        docsPage,
        '07-docs',
        5400,
        async () => {
          const t0 = performance.now()
          await docsPage.waitForTimeout(420)

          // Click preset segments (`绯红` -> `赛博`)
          const crimsonBtn = docsPage.locator('.ac-home__segmented-wrap button', { hasText: '绯红' }).first()
          if ((await crimsonBtn.count()) > 0) {
            docsPresetClicksSec.push(21.9 + (performance.now() - t0) / 1000)
            await crimsonBtn.click()
            await docsPage.waitForTimeout(420)
          }
          const cyberBtn = docsPage.locator('.ac-home__segmented-wrap button', { hasText: '赛博' }).first()
          if ((await cyberBtn.count()) > 0) {
            docsPresetClicksSec.push(21.9 + (performance.now() - t0) / 1000)
            await cyberBtn.click()
            await docsPage.waitForTimeout(420)
          }

          // Toggle dark mode in the real VitePress navbar!
          const themeToggle = docsPage.locator('.VPSwitchAppearance').first()
          if ((await themeToggle.count()) > 0) {
            docsDarkToggleSec = 21.9 + (performance.now() - t0) / 1000
            await themeToggle.click()
            await docsPage.waitForTimeout(420)
          }

          // Fast smooth tour of the entire docs homepage top-to-bottom
          const maxScroll = await docsPage.evaluate(() =>
            Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
          )
          await smoothScroll(docsPage, 0, maxScroll, 1550)
          await docsPage.waitForTimeout(160)

          // Jump back to Hero and click real `快速开始` button (triggers burst + navigates!)
          await docsPage.evaluate(() => window.scrollTo(0, 0))
          await docsPage.waitForTimeout(160)
          const startBtn = docsPage.locator('.ac-home__actions button', { hasText: '快速开始' }).first()
          if ((await startBtn.count()) > 0) {
            docsStartBurstSec = 21.9 + (performance.now() - t0) / 1000
            await startBtn.click()
            await docsPage.waitForTimeout(950)
            await docsPage.screenshot({ path: join(OUT_DIR, 'qa-docs-start.png'), type: 'png' })
          }
        },
        { backdropPng: docsBackdrop, maskPng: docsMask, overlayRect: docsRect },
      ),
    )
    await docsCtx.close()

    // 08-github (3.0s): REAL PC DESKTOP (1280x800) GitHub repo framed inside inked browser window!
    const ghBackdrop = join(FRAMES_ROOT, 'backdrop-github.png')
    const ghMask = join(FRAMES_ROOT, 'mask-github.png')
    const ghRect = await renderDesktopFrameBackdrop(browser, ghBackdrop, ghMask, {
      step: '08 / 08',
      headline: 'GitHub 仓库',
      subline: '搜 xxxace / ace-comic-ui 就能找到',
      url: 'github.com/xxxace/ace-comic-ui',
      pill: '欢迎点 Star · 提 Issue · 给优化建议',
      accentHex: '#22D3EE',
      shadowHex: '#64748B',
    })
    let githubCaptured = false
    const ghCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      deviceScaleFactor: 1,
      locale: 'zh-CN',
    })
    const ghPage = await ghCtx.newPage()
    try {
      let loaded = false
      let lastErr: unknown
      for (let attempt = 1; attempt <= 2 && !loaded; attempt += 1) {
        try {
          await ghPage.goto(GITHUB_URL, { waitUntil: 'domcontentloaded', timeout: 25000 })
          await ghPage.waitForSelector('article.markdown-body, #readme', { timeout: 20000 })
          loaded = true
        } catch (err) {
          lastErr = err
          console.warn(`[reel] GitHub attempt ${attempt} failed:`, err instanceof Error ? err.message : String(err))
          await ghPage.waitForTimeout(1200)
        }
      }
      if (!loaded) throw lastErr ?? new Error('GitHub page failed to load')
      await ghPage.waitForTimeout(900)
      await ghPage.evaluate(async () => {
        const readme = document.querySelector('#readme, article.markdown-body')
        const imgs = readme ? [...readme.querySelectorAll('img')] : []
        await Promise.all(
          imgs.slice(0, 3).map((img) =>
            img.complete
              ? Promise.resolve()
              : new Promise<void>((res) => {
                  img.addEventListener('load', () => res(), { once: true })
                  img.addEventListener('error', () => res(), { once: true })
                  setTimeout(res, 2500)
                }),
          ),
        )
      })
      const readmeTop = await ghPage.evaluate(() => {
        const img = document.querySelector('#readme img, article.markdown-body img')
        if (img) return Math.max(0, img.getBoundingClientRect().top + window.scrollY - 24)
        const el = document.querySelector('#readme, article.markdown-body')
        if (!el) return 880
        return Math.max(880, el.getBoundingClientRect().top + window.scrollY - 12)
      })
      clipPaths.push(
        await captureClip(
          ghCtx,
          ghPage,
          '08-github',
          3000,
          async () => {
            await ghPage.waitForTimeout(700)
            await smoothScroll(ghPage, 0, readmeTop, 1500)
          },
          { backdropPng: ghBackdrop, maskPng: ghMask, overlayRect: ghRect },
        ),
      )
      githubCaptured = true
    } catch {
      console.warn('[reel] Live GitHub capture unavailable; falling back to local repo card.')
    } finally {
      await ghCtx.close()
    }
    if (!githubCaptured) {
      await resetReel(page)
      await setReel(page, { scene: 'github-fallback', theme: 'dark', preset: 'default' })
      await page.waitForTimeout(120)
      clipPaths.push(
        await captureClip(context, page, '08-github', 3000, async () => {
          await page.waitForTimeout(2400)
        }),
      )
    }

    // 09-cta (3.2s): Modular end card (swap after npm release!)
    await resetReel(page)
    await setReel(page, { scene: 'cta', theme: 'dark', preset: 'default' })
    await page.waitForTimeout(120)
    clipPaths.push(
      await captureClip(context, page, '09-cta', 3200, async () => {
        await page.waitForTimeout(2600)
      }),
    )

    await context.close()

    // Concatenate into preview-all.mp4
    const listFile = join(OUT_DIR, '_concat.txt')
    writeFileSync(listFile, `${clipPaths.map((p) => `file '${toPosix(p)}'`).join('\n')}\n`)
    const previewPath = join(OUT_DIR, 'preview-all.mp4')
    const cat = spawnSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-y',
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        listFile,
        '-c',
        'copy',
        '-movflags',
        '+faststart',
        previewPath,
      ],
      { stdio: 'inherit' },
    )
    if (cat.status !== 0) throw new Error('ffmpeg concat failed for preview-all.mp4')
    rmSync(listFile, { force: true })

    // Synthesize frame-exact comic SFX + calm warm groove bed and mux final upload-ready MP4s!
    const audioDir = join(FRAMES_ROOT, '_audio')
    const events = {
      totalSec: 33.5,
      hookBurst1Sec: 0.12,
      hookBurst2Sec: 1.62,
      slideConfirmSec: 5.4 + slideConfirmRelSec,
      cardTearSec: 5.4 + cardTearRelSec,
      likeSec: 9.6 + likeRelSec,
      switchSec: 9.6 + switchRelSec,
      knobStartSec: 9.6 + knobStartRelSec,
      knobStepOffsetsSec,
      knobMaxSec: 9.6 + knobMaxRelSec,
      progressFullSec: 9.6 + progressFullRelSec,
      resultSec: 14.1 + resultRelSec,
      dialogOpenSec: 14.1 + dialogOpenRelSec,
      docsPresetClicksSec,
      docsDarkToggleSec,
      docsStartBurstSec,
      githubStartSec: 27.3,
      ctaStartSec: 30.3,
    }
    writeFileSync(join(OUT_DIR, 'events.json'), `${JSON.stringify(events, null, 2)}\n`)
    const { sfxWav, fullWav } = generateReelAudio(audioDir, events)

    const mux = (wavPath: string, outName: string) => {
      const outFile = join(OUT_DIR, outName)
      const res = spawnSync(
        'ffmpeg',
        [
          '-hide_banner',
          '-loglevel',
          'error',
          '-y',
          '-i',
          previewPath,
          '-i',
          wavPath,
          '-af',
          'lowpass=f=7500',
          '-c:v',
          'copy',
          '-c:a',
          'aac',
          '-b:a',
          '192k',
          '-shortest',
          '-movflags',
          '+faststart',
          outFile,
        ],
        { stdio: 'inherit' },
      )
      if (res.status !== 0) throw new Error(`ffmpeg mux failed for ${outName}`)
      console.log(`[reel] ${outName} muxed with 48kHz stereo AAC audio`)
    }
    mux(fullWav, 'final-with-sfx.mp4')
    mux(sfxWav, 'preview-sfx-only.mp4')

    // Build 3x3 QA contact sheet from near the end (showing final settled interaction!) of each clip
    const thumbs: string[] = []
    for (let i = 0; i < clipPaths.length; i += 1) {
      const thumbPath = join(FRAMES_ROOT, `thumb-${i}.png`)
      spawnSync(
        'ffmpeg',
        [
          '-hide_banner',
          '-loglevel',
          'error',
          '-y',
          '-sseof',
          '-0.5',
          '-i',
          clipPaths[i]!,
          '-frames:v',
          '1',
          '-vf',
          'scale=360:640',
          thumbPath,
        ],
        { stdio: 'ignore' },
      )
      if (existsSync(thumbPath)) thumbs.push(thumbPath)
    }
    if (thumbs.length >= 9) {
      const inputs = thumbs.slice(0, 9).flatMap((p) => ['-i', p])
      const sheetPath = join(OUT_DIR, 'qa-contact-sheet.png')
      spawnSync(
        'ffmpeg',
        [
          '-hide_banner',
          '-loglevel',
          'error',
          '-y',
          ...inputs,
          '-filter_complex',
          '[0:v][1:v][2:v]hstack=inputs=3[r0];[3:v][4:v][5:v]hstack=inputs=3[r1];[6:v][7:v][8:v]hstack=inputs=3[r2];[r0][r1][r2]vstack=inputs=3[out]',
          '-map',
          '[out]',
          sheetPath,
        ],
        { stdio: 'inherit' },
      )
      console.log(`[reel] qa-contact-sheet.png saved (${sheetPath})`)
    }

    console.log(`\n✅ Recorded ${clipPaths.length} clips + preview-all.mp4 + final-with-sfx.mp4 + preview-sfx-only.mp4 + cover-1080x1920.png -> ${OUT_DIR}`)
  } finally {
    await browser.close()
    killTree(pgProc)
    killTree(docsProc)
    await new Promise((r) => setTimeout(r, 400))
    rmSync(FRAMES_ROOT, { recursive: true, force: true })
  }
}

await recordClips()
