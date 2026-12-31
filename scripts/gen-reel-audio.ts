/**
 * Synthesizes punchy, frame-exact comic/manga foley SFX and an optional
 * calm minimalist groove matched 1:1 to the 33.50s Reel timeline.
 *
 * Outputs 48 kHz stereo 16-bit PCM WAV files inside .qa-sheets/reel/_audio/
 * Zero external dependencies.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SAMPLE_RATE = 48000
const DEFAULT_TOTAL_SEC = 33.5

function createRng(seed: number): () => number {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
}

class MixBus {
  totalSamples: number
  totalSec: number
  left: Float32Array
  right: Float32Array
  rng = createRng(20261231)

  constructor(totalSec: number) {
    this.totalSec = totalSec
    this.totalSamples = Math.round(SAMPLE_RATE * totalSec)
    this.left = new Float32Array(this.totalSamples)
    this.right = new Float32Array(this.totalSamples)
  }

  noise(): number {
    return this.rng() * 2 - 1
  }

  addSample(idx: number, sample: number, gain: number, pan = 0): void {
    if (idx < 0 || idx >= this.totalSamples) return
    const angle = (pan + 1) * 0.25 * Math.PI
    const gL = Math.cos(angle) * gain
    const gR = Math.sin(angle) * gain
    this.left[idx] = (this.left[idx] ?? 0) + sample * gL
    this.right[idx] = (this.right[idx] ?? 0) + sample * gR
  }

  /** Heavy manga impact boom (`咚!!`) — sub drop + tight noise slap. */
  impactBoom(timeSec: number, gain = 0.85, pitchScale = 1): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    const len = Math.round(0.55 * SAMPLE_RATE)
    let phase = 0
    let lp = 0
    for (let i = 0; i < len; i += 1) {
      const t = i / SAMPLE_RATE
      const freq = (36 + 122 * Math.exp(-t * 16)) * pitchScale
      phase += (2 * Math.PI * freq) / SAMPLE_RATE
      const sub = Math.sin(phase) * Math.exp(-t * 5.2)
      const punch = Math.sin(phase * 1.95) * Math.exp(-t * 24) * 0.35
      lp += 0.22 * (this.noise() - lp)
      const slap = lp * Math.exp(-t * 36) * 0.72
      const val = Math.tanh((sub + punch + slap) * 1.45)
      this.addSample(start + i, val, gain)
    }
  }

  /** Rising taiko/rumble stamp (`轰`) for arc-stamp & knob rotation steps. */
  rumbleStep(timeSec: number, pitch = 1, gain = 0.58, pan = 0): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    const len = Math.round(0.32 * SAMPLE_RATE)
    let phase = 0
    let lp = 0
    for (let i = 0; i < len; i += 1) {
      const t = i / SAMPLE_RATE
      const freq = (52 + 88 * Math.exp(-t * 18)) * pitch
      phase += (2 * Math.PI * freq) / SAMPLE_RATE
      const body = Math.sin(phase) * Math.exp(-t * 9.5)
      lp += 0.16 * (this.noise() - lp)
      const grit = lp * Math.exp(-t * 26) * 0.55
      const val = Math.tanh((body + grit) * 1.35)
      this.addSample(start + i, val, gain, pan)
    }
  }

  /** Swept band-pass air whoosh (`咻──`) smoothed so it never hisses. */
  whoosh(timeSec: number, durSec = 0.24, gain = 0.24, panStart = -0.45, panEnd = 0.45): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    const len = Math.round(durSec * SAMPLE_RATE)
    let lp = 0
    let bp = 0
    for (let i = 0; i < len; i += 1) {
      const u = i / len
      const env = Math.sin(u * Math.PI) ** 1.45
      const cutoff = 0.025 + 0.16 * Math.sin(u * Math.PI) ** 0.9
      const n = this.noise()
      lp += cutoff * (n - lp)
      bp += cutoff * (lp - bp)
      const pan = panStart + (panEnd - panStart) * u
      this.addSample(start + i, (lp - bp) * 1.65 * env, gain, pan)
    }
  }

  /** Crisp metallic lock latch (`咔锵!!`) for AcSlideConfirm. */
  lockClank(timeSec: number, gain = 0.6): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    for (let i = 0; i < Math.round(0.055 * SAMPLE_RATE); i += 1) {
      const t = i / SAMPLE_RATE
      const val = Math.sin(2 * Math.PI * (520 + 220 * Math.exp(-t * 70)) * t) * Math.exp(-t * 65)
      this.addSample(start + i, val, gain * 0.52, -0.15)
    }
    const offset = Math.round(0.045 * SAMPLE_RATE)
    for (let i = 0; i < Math.round(0.32 * SAMPLE_RATE); i += 1) {
      const t = i / SAMPLE_RATE
      const metal =
        Math.sin(2 * Math.PI * 860 * t) * 0.45 +
        Math.sin(2 * Math.PI * 1290 * t) * 0.25 +
        Math.sin(2 * Math.PI * 1720 * t) * 0.12
      const thud = Math.sin(2 * Math.PI * (82 + 78 * Math.exp(-t * 26)) * t) * Math.exp(-t * 14)
      const val = Math.tanh(metal * Math.exp(-t * 16) + thud * 0.8)
      this.addSample(start + offset + i, val, gain, 0.1)
    }
  }

  /** Tactile manga paper rip (`咔嚓!!`) smoothed to avoid harsh sizzle. */
  paperRip(timeSec: number, durSec = 0.34, gain = 0.58): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    const len = Math.round(durSec * SAMPLE_RATE)
    let lp = 0
    let bp = 0
    for (let i = 0; i < len; i += 1) {
      const u = i / len
      const n = this.noise()
      lp += 0.28 * (n - lp)
      bp += 0.06 * (lp - bp)
      const teeth = 0.45 + 0.55 * Math.abs(Math.sin(2 * Math.PI * (20 + 14 * u) * (i / SAMPLE_RATE)))
      const env = Math.sin(u * Math.PI) ** 0.8 * teeth
      const crack = u > 0.62 && u < 0.72 ? 1.35 : 1
      this.addSample(start + i, Math.tanh((lp - bp) * 1.3 * env * crack), gain, -0.2 + 0.4 * u)
    }
    this.rumbleStep(timeSec + 0.04, 1.25, 0.32, 0)
  }

  /** Bubbly upward pop (`咚!`) for AcLikeButton. */
  pop(timeSec: number, gain = 0.58): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    const len = Math.round(0.14 * SAMPLE_RATE)
    let phase = 0
    for (let i = 0; i < len; i += 1) {
      const t = i / SAMPLE_RATE
      const freq = 340 + 620 * (1 - Math.exp(-t * 32))
      phase += (2 * Math.PI * freq) / SAMPLE_RATE
      const val = Math.sin(phase) * Math.exp(-t * 24)
      this.addSample(start + i, val, gain, -0.2)
    }
  }

  /** Soft wooden/mechanical switch click (`啪!`). */
  switchSnap(timeSec: number, gain = 0.48): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    for (const [delay, freq, g] of [
      [0, 1020, 0.6],
      [0.032, 1380, 0.85],
    ] as const) {
      const off = Math.round(delay * SAMPLE_RATE)
      const len = Math.round(0.032 * SAMPLE_RATE)
      for (let i = 0; i < len; i += 1) {
        const t = i / SAMPLE_RATE
        const val = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 145)
        this.addSample(start + off + i, val, gain * g, 0.15)
      }
    }
  }

  /** Glassy pentatonic chime (`闪耀!`) for stars & gauge completion. */
  chime(timeSec: number, freqHz: number, durSec = 0.28, gain = 0.36, pan = 0): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    const len = Math.round(durSec * SAMPLE_RATE)
    for (let i = 0; i < len; i += 1) {
      const t = i / SAMPLE_RATE
      const attack = Math.min(1, t / 0.004)
      const val =
        (Math.sin(2 * Math.PI * freqHz * t) * 0.72 +
          Math.sin(2 * Math.PI * freqHz * 2 * t) * 0.2 +
          Math.sin(2 * Math.PI * freqHz * 3 * t) * 0.08) *
        attack *
        Math.exp(-t * 10.5)
      this.addSample(start + i, val, gain, pan)
    }
  }

  /** Soft warm camera shutter click for preset switching (no harsh white noise). */
  shutter(timeSec: number, gain = 0.42, pan = 0): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    let lp = 0
    for (let i = 0; i < Math.round(0.045 * SAMPLE_RATE); i += 1) {
      const t = i / SAMPLE_RATE
      lp += 0.18 * (this.noise() - lp)
      const snap = Math.sin(2 * Math.PI * 1040 * t) * Math.exp(-t * 130) * 0.42
      const body = Math.sin(2 * Math.PI * 260 * t) * Math.exp(-t * 90) * 0.35
      this.addSample(start + i, (lp * Math.exp(-t * 110) * 0.65 + snap + body), gain, pan)
    }
  }

  /** Completion arcade chord (`完成!!`). */
  fanfare(timeSec: number, gain = 0.42): void {
    const freqs = [523.25, 659.25, 783.99, 987.77, 1174.66]
    for (let i = 0; i < freqs.length; i += 1) {
      this.chime(timeSec + i * 0.032, freqs[i]!, 0.75, gain * (0.85 - i * 0.08), -0.3 + i * 0.15)
    }
    this.impactBoom(timeSec, 0.34, 1.35)
  }

  /** Crisp ascending charge arpeggio when AcProgress fills to 100%. */
  powerUp(timeSec: number, gain = 0.34): void {
    const notes = [440, 554.37, 659.25, 880, 1108.73]
    for (let i = 0; i < notes.length; i += 1) {
      this.chime(timeSec + i * 0.048, notes[i]!, 0.32, gain, -0.25 + i * 0.12)
    }
  }

  /** Soft warm ratchet tick as the dial turns. */
  dialTick(timeSec: number, pitch = 1, gain = 0.24): void {
    const start = Math.round(timeSec * SAMPLE_RATE)
    for (let i = 0; i < Math.round(0.024 * SAMPLE_RATE); i += 1) {
      const t = i / SAMPLE_RATE
      const val = Math.sin(2 * Math.PI * (640 * pitch) * t) * Math.exp(-t * 165)
      this.addSample(start + i, val, gain, -0.22)
    }
  }

  /**
   * Subtle, zero-fatigue minimalist pulse bed (warm soft chords + gentle low pulse;
   * intentionally NO harsh white-noise hi-hats so comic SFX stay crisp and pleasant).
   */
  addBeatBed(): void {
    const bpm = 112
    const beatSec = 60 / bpm
    const chords: ReadonlyArray<readonly number[]> = [
      [174.61, 220.0, 261.63], // Fmaj
      [196.0, 246.94, 293.66], // G
      [164.81, 220.0, 261.63], // Am/E
      [196.0, 261.63, 329.63], // C/G
    ]
    let bar = 0
    for (let t = 2.8; t < this.totalSec - 1.2; t += beatSec * 4) {
      const env =
        t > 21.8 && t < 30.2
          ? 0.45 // gently duck during docs / GitHub reading scenes
          : t >= 30.2
            ? Math.max(0, (this.totalSec - t) / 3.3) * 0.65
            : 1
      const chord = chords[bar % chords.length]!
      // Warm Rhodes-like soft sine pad per bar (zero high-frequency fizz)
      const padStart = Math.round(t * SAMPLE_RATE)
      const padLen = Math.round(beatSec * 3.85 * SAMPLE_RATE)
      for (let i = 0; i < padLen; i += 1) {
        const dt = i / SAMPLE_RATE
        const atk = Math.min(1, dt / 0.14)
        const rel = dt > beatSec * 3.0 ? Math.max(0, (beatSec * 3.85 - dt) / (beatSec * 0.85)) : 1
        let sum = 0
        for (const f of chord) sum += Math.sin(2 * Math.PI * f * dt)
        this.addSample(padStart + i, (sum / chord.length) * atk * rel, 0.068 * env, 0)
      }
      // Gentle muted heart-beat thump on beats 1 and 3 only (half-time calm groove)
      for (const beatOff of [0, 2]) {
        const start = Math.round((t + beatOff * beatSec) * SAMPLE_RATE)
        let phase = 0
        for (let i = 0; i < Math.round(0.16 * SAMPLE_RATE); i += 1) {
          const dt = i / SAMPLE_RATE
          phase += (2 * Math.PI * (44 + 62 * Math.exp(-dt * 26))) / SAMPLE_RATE
          this.addSample(start + i, Math.sin(phase) * Math.exp(-dt * 18), 0.11 * env)
        }
      }
      bar += 1
    }
  }

  /** Write 16-bit PCM stereo WAV with soft peak limiting. */
  writeWav(outPath: string): void {
    let peak = 0
    for (let i = 0; i < this.totalSamples; i += 1) {
      peak = Math.max(peak, Math.abs(this.left[i] ?? 0), Math.abs(this.right[i] ?? 0))
    }
    const norm = peak > 0.92 ? 0.92 / peak : 1

    const dataBytes = this.totalSamples * 4
    const buf = Buffer.alloc(44 + dataBytes)
    buf.write('RIFF', 0)
    buf.writeUInt32LE(36 + dataBytes, 4)
    buf.write('WAVE', 8)
    buf.write('fmt ', 12)
    buf.writeUInt32LE(16, 16)
    buf.writeUInt16LE(1, 20)
    buf.writeUInt16LE(2, 22)
    buf.writeUInt32LE(SAMPLE_RATE, 24)
    buf.writeUInt32LE(SAMPLE_RATE * 4, 28)
    buf.writeUInt16LE(4, 32)
    buf.writeUInt16LE(16, 34)
    buf.write('data', 36)
    buf.writeUInt32LE(dataBytes, 40)

    let off = 44
    for (let i = 0; i < this.totalSamples; i += 1) {
      const l = Math.max(-1, Math.min(1, Math.tanh((this.left[i] ?? 0) * norm * 1.05)))
      const r = Math.max(-1, Math.min(1, Math.tanh((this.right[i] ?? 0) * norm * 1.05)))
      buf.writeInt16LE(Math.round(l * 32767), off)
      buf.writeInt16LE(Math.round(r * 32767), off + 2)
      off += 4
    }
    writeFileSync(outPath, buf)
  }
}

export interface ReelAudioEvents {
  totalSec?: number
  hookBurst1Sec: number
  hookBurst2Sec: number
  slideConfirmSec: number
  cardTearSec: number
  likeSec: number
  switchSec: number
  knobStartSec: number
  knobStepOffsetsSec: number[]
  knobMaxSec: number
  progressFullSec: number
  resultSec: number
  dialogOpenSec: number
  docsPresetClicksSec?: number[]
  docsDarkToggleSec?: number
  docsStartBurstSec?: number
  githubStartSec?: number
  ctaStartSec?: number
}

export function generateReelAudio(outDir: string, events: ReelAudioEvents): {
  sfxWav: string
  fullWav: string
} {
  mkdirSync(outDir, { recursive: true })
  const totalSec = events.totalSec ?? DEFAULT_TOTAL_SEC
  const githubStart = events.githubStartSec ?? 27.3
  const ctaStart = events.ctaStartSec ?? 30.3

  const populateSfx = (bus: MixBus) => {
    // Scene 1: 01-hook (0.00 - 2.80s)
    bus.impactBoom(events.hookBurst1Sec, 0.92, 0.96)
    bus.chime(events.hookBurst1Sec + 0.04, 1318.5, 0.2, 0.14, 0.2)
    bus.impactBoom(events.hookBurst2Sec, 0.72, 1.12)

    // Scene 2: 02-brand (2.80 - 5.40s)
    bus.whoosh(2.74, 0.24, 0.28, -0.5, 0.5)
    bus.rumbleStep(2.96, 0.85, 0.44, -0.3)
    bus.rumbleStep(3.04, 1.0, 0.5, -0.1)
    bus.rumbleStep(3.12, 1.18, 0.56, 0.15)
    bus.impactBoom(3.2, 0.72, 1.05)
    bus.shutter(3.95, 0.34, 0.15)

    // Scene 3: 03-slide-tear (5.40 - 9.60s)
    bus.whoosh(5.32, 0.24, 0.26, 0.45, -0.45)
    bus.lockClank(events.slideConfirmSec, 0.68)
    bus.paperRip(events.cardTearSec, 0.36, 0.66)

    // Scene 4: 04-controls (9.60 - 14.10s)
    bus.whoosh(9.52, 0.22, 0.24, -0.45, 0.45)
    bus.pop(events.likeSec, 0.6)
    bus.switchSnap(events.switchSec, 0.56)
    bus.chime(events.switchSec + 0.28, 783.99, 0.18, 0.24, -0.1)
    bus.chime(events.switchSec + 0.38, 1046.5, 0.22, 0.28, 0.1)
    for (let i = 0; i < events.knobStepOffsetsSec.length; i += 1) {
      const t = events.knobStartSec + events.knobStepOffsetsSec[i]!
      const pitch = 0.82 + i * 0.16
      bus.dialTick(t, pitch, 0.24)
      bus.rumbleStep(t, pitch, 0.32 + i * 0.08, -0.2 + i * 0.12)
    }
    bus.impactBoom(events.knobMaxSec, 0.58, 1.18)
    bus.powerUp(events.progressFullSec, 0.34)

    // Scene 5: 05-result-dialog (14.10 - 17.90s)
    bus.whoosh(14.02, 0.24, 0.26, 0.45, -0.45)
    bus.fanfare(events.resultSec, 0.4)
    bus.whoosh(events.resultSec + 1.1, 0.18, 0.2, -0.3, 0.3)
    bus.pop(events.dialogOpenSec, 0.46)

    // Scene 6: 06-themes (17.90 - 21.90s)
    bus.whoosh(17.82, 0.22, 0.24, -0.45, 0.45)
    bus.shutter(18.65, 0.42, -0.2)
    bus.shutter(19.4, 0.44, 0.2)
    bus.shutter(20.15, 0.46, -0.15)
    bus.shutter(20.9, 0.48, 0.15)

    // Scene 7: 07-docs PC frame (21.90 - githubStart)
    bus.whoosh(21.82, 0.26, 0.28, -0.5, 0.5)
    for (let i = 0; i < (events.docsPresetClicksSec?.length ?? 0); i += 1) {
      bus.shutter(events.docsPresetClicksSec![i]!, 0.42, i % 2 === 0 ? -0.15 : 0.15)
    }
    if (events.docsDarkToggleSec !== undefined) {
      bus.switchSnap(events.docsDarkToggleSec, 0.52)
    }
    if (events.docsStartBurstSec !== undefined) {
      bus.impactBoom(events.docsStartBurstSec, 0.62, 1.1)
    }

    // Scene 8: 08-github PC frame
    bus.whoosh(githubStart - 0.08, 0.26, 0.28, 0.5, -0.5)

    // Scene 9: CTA
    bus.whoosh(ctaStart - 0.08, 0.26, 0.28, -0.45, 0.45)
    bus.fanfare(ctaStart + 0.22, 0.3)
  }

  const sfxBus = new MixBus(totalSec)
  populateSfx(sfxBus)
  const sfxWav = join(outDir, 'audio-sfx.wav')
  sfxBus.writeWav(sfxWav)

  const fullBus = new MixBus(totalSec)
  fullBus.addBeatBed()
  populateSfx(fullBus)
  const fullWav = join(outDir, 'audio-full.wav')
  fullBus.writeWav(fullWav)

  return { sfxWav, fullWav }
}
