export type ChillAudioMode = 'rain' | 'lofi' | 'mix'

interface ChordVoicing {
  name: string
  bass: number
  notes: number[]
  melody: number[]
}

// Warm Lo-fi progression: Fmaj7 -> Em7 -> Dm7 -> Cmaj7 (~68 BPM)
const LOFI_CHORDS: ChordVoicing[] = [
  {
    name: 'Fmaj7',
    bass: 87.31, // F2
    notes: [174.61, 220.0, 261.63, 329.63, 392.0], // F3 A3 C4 E4 G4
    melody: [523.25, 440.0, 392.0], // C5 A4 G4
  },
  {
    name: 'Em7',
    bass: 82.41, // E2
    notes: [164.81, 196.0, 246.94, 293.66, 392.0], // E3 G3 B3 D4 G4
    melody: [493.88, 392.0, 440.0], // B4 G4 A4
  },
  {
    name: 'Dm7',
    bass: 73.42, // D2
    notes: [146.83, 174.61, 220.0, 261.63, 329.63], // D3 F3 A3 C4 E4
    melody: [440.0, 392.0, 329.63], // A4 G4 E4
  },
  {
    name: 'Cmaj7',
    bass: 65.41, // C2
    notes: [130.81, 196.0, 246.94, 293.66, 329.63], // C3 G3 B3 D4 E4
    melody: [392.0, 493.88, 523.25], // G4 B4 C5
  },
]

const BPM = 68
const BEAT_SEC = 60 / BPM // ~0.882s
const BAR_SEC = BEAT_SEC * 4 // ~3.529s

export class ChillAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null

  // Rain graph
  private rainSource: AudioBufferSourceNode | null = null
  private rainLfo: OscillatorNode | null = null
  private rainGain: GainNode | null = null

  // Lo-fi bus
  private lofiBus: GainNode | null = null
  private lofiGain: GainNode | null = null
  private lofiTimer: number | null = null
  private nextChordTime = 0
  private chordIndex = 0

  private isPlaying = false
  private mode: ChillAudioMode = 'mix'
  private rainVolume = 0.55
  private lofiVolume = 0.65
  private onChordChange?: (chordName: string) => void

  constructor(onChordChange?: (chordName: string) => void) {
    this.onChordChange = onChordChange
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      this.ctx = new AudioCtx()

      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0.88
      this.masterGain.connect(this.ctx.destination)

      this.setupRainGraph(this.ctx)
      this.setupLofiGraph(this.ctx)
    }
    return this.ctx
  }

  private createSeamlessRainBuffer(ctx: AudioContext): AudioBuffer {
    const durationSec = 6
    const sampleRate = ctx.sampleRate
    const length = sampleRate * durationSec
    const buffer = ctx.createBuffer(2, length, sampleRate)

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch)
      // Paul Kellet pink noise blended with gentle brown warmth
      let b0 = 0
      let b1 = 0
      let b2 = 0
      let b3 = 0
      let b4 = 0
      let b5 = 0
      let b6 = 0
      let brown = 0

      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.99886 * b0 + white * 0.0555179
        b1 = 0.99332 * b1 + white * 0.0750759
        b2 = 0.969 * b2 + white * 0.153852
        b3 = 0.8665 * b3 + white * 0.3104856
        b4 = 0.55 * b4 + white * 0.5329522
        b5 = -0.7616 * b5 - white * 0.016898
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045
        b6 = white * 0.115926

        brown = (brown + 0.025 * white) / 1.025
        data[i] = pink * 0.72 + brown * 0.55
      }

      // Crossfade last 0.4s with first 0.4s for completely click-free seamless looping
      const fadeSamples = Math.floor(sampleRate * 0.4)
      for (let i = 0; i < fadeSamples; i++) {
        const t = i / fadeSamples
        const endIdx = length - fadeSamples + i
        data[i] = data[i] * t + data[endIdx] * (1 - t)
      }
    }

    return buffer
  }

  private setupRainGraph(ctx: AudioContext) {
    if (!this.masterGain) return

    const buffer = this.createSeamlessRainBuffer(ctx)
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true

    const highpass = ctx.createBiquadFilter()
    highpass.type = 'highpass'
    highpass.frequency.value = 120

    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 920
    lowpass.Q.value = 0.65

    const warmth = ctx.createBiquadFilter()
    warmth.type = 'highshelf'
    warmth.frequency.value = 2400
    warmth.gain.value = -10

    // Gentle LFO breathing on rain filter
    const lfo = ctx.createOscillator()
    const lfoGain = ctx.createGain()
    lfo.frequency.value = 0.085
    lfoGain.gain.value = 150
    lfo.connect(lfoGain)
    lfoGain.connect(lowpass.frequency)

    const rainGain = ctx.createGain()
    rainGain.gain.value = 0

    source.connect(highpass)
    highpass.connect(lowpass)
    lowpass.connect(warmth)
    warmth.connect(rainGain)
    rainGain.connect(this.masterGain)

    source.start()
    lfo.start()

    this.rainSource = source
    this.rainLfo = lfo
    this.rainGain = rainGain
  }

  private setupLofiGraph(ctx: AudioContext) {
    if (!this.masterGain) return

    const bus = ctx.createGain()
    bus.gain.value = 1

    // Warm Rhodes low-pass coloration
    const lofiLp = ctx.createBiquadFilter()
    lofiLp.type = 'lowpass'
    lofiLp.frequency.value = 1250
    lofiLp.Q.value = 0.7

    // Soft analog echo for dreamy lo-fi space
    const delay = ctx.createDelay(1.0)
    delay.delayTime.value = BEAT_SEC * 0.5
    const feedback = ctx.createGain()
    feedback.gain.value = 0.24
    const delayFilter = ctx.createBiquadFilter()
    delayFilter.type = 'lowpass'
    delayFilter.frequency.value = 820
    const wetGain = ctx.createGain()
    wetGain.gain.value = 0.28

    const lofiGain = ctx.createGain()
    lofiGain.gain.value = 0

    bus.connect(lofiLp)
    lofiLp.connect(lofiGain)

    lofiLp.connect(delay)
    delay.connect(delayFilter)
    delayFilter.connect(feedback)
    feedback.connect(delay)
    delayFilter.connect(wetGain)
    wetGain.connect(lofiGain)

    lofiGain.connect(this.masterGain)

    this.lofiBus = bus
    this.lofiGain = lofiGain
  }

  private playRhodesTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    velocity: number,
    isBass = false,
  ) {
    if (!this.lofiBus) return

    const noteGain = ctx.createGain()
    noteGain.gain.setValueAtTime(0.0001, startTime)
    noteGain.gain.linearRampToValueAtTime(velocity, startTime + 0.045)
    noteGain.gain.exponentialRampToValueAtTime(velocity * 0.45, startTime + duration * 0.45)
    noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration)

    // Warm sine body
    const osc1 = ctx.createOscillator()
    osc1.type = 'sine'
    osc1.frequency.setValueAtTime(freq, startTime)

    // Soft detuned triangle layer for tape-warm electric piano tone
    const osc2 = ctx.createOscillator()
    osc2.type = 'triangle'
    osc2.frequency.setValueAtTime(freq * 1.0018, startTime)
    const osc2Gain = ctx.createGain()
    osc2Gain.gain.value = isBass ? 0.14 : 0.22

    osc1.connect(noteGain)
    osc2.connect(osc2Gain)
    osc2Gain.connect(noteGain)

    // Gentle Rhodes tine shimmer on upper chord tones
    if (!isBass) {
      const tine = ctx.createOscillator()
      tine.type = 'sine'
      tine.frequency.setValueAtTime(freq * 2, startTime)
      const tineGain = ctx.createGain()
      tineGain.gain.setValueAtTime(velocity * 0.18, startTime)
      tineGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.22)
      tine.connect(tineGain)
      tineGain.connect(this.lofiBus)
      tine.start(startTime)
      tine.stop(startTime + 0.25)
    }

    noteGain.connect(this.lofiBus)

    osc1.start(startTime)
    osc2.start(startTime)
    osc1.stop(startTime + duration + 0.05)
    osc2.stop(startTime + duration + 0.05)
  }

  private scheduleNextChord() {
    if (!this.ctx || !this.isPlaying) return
    const ctx = this.ctx

    while (this.nextChordTime < ctx.currentTime + 0.35) {
      const chord = LOFI_CHORDS[this.chordIndex % LOFI_CHORDS.length]
      const t0 = this.nextChordTime

      // Notify UI slightly aligned with chord start
      const delayMs = Math.max(0, (t0 - ctx.currentTime) * 1000)
      const chordName = chord.name
      window.setTimeout(() => {
        if (this.isPlaying) {
          this.onChordChange?.(chordName)
        }
      }, delayMs)

      // Deep warm bass note on beat 1 and soft repeat on beat 3
      this.playRhodesTone(ctx, chord.bass, t0, BAR_SEC * 0.92, 0.18, true)
      this.playRhodesTone(ctx, chord.bass * 2, t0 + BEAT_SEC * 2, BEAT_SEC * 1.8, 0.075, true)

      // Gentle arpeggiated chord strum on beat 1
      chord.notes.forEach((freq, idx) => {
        this.playRhodesTone(ctx, freq, t0 + idx * 0.038, BAR_SEC * 0.9, 0.068)
      })

      // Soft re-voiced tender chord brush on beat 3
      chord.notes.slice(1, 4).forEach((freq, idx) => {
        this.playRhodesTone(ctx, freq, t0 + BEAT_SEC * 2.5 + idx * 0.032, BEAT_SEC * 1.45, 0.038)
      })

      // Delicate lo-fi bell melody motif on beats 2 and 3.5
      const m1 = chord.melody[0]
      const m2 = chord.melody[1]
      const m3 = chord.melody[2]
      this.playRhodesTone(ctx, m1, t0 + BEAT_SEC * 1.5, BEAT_SEC * 1.3, 0.042)
      this.playRhodesTone(ctx, m2, t0 + BEAT_SEC * 2.75, BEAT_SEC * 1.1, 0.035)
      if (this.chordIndex % 2 === 1) {
        this.playRhodesTone(ctx, m3, t0 + BEAT_SEC * 3.5, BEAT_SEC * 0.85, 0.032)
      }

      this.chordIndex = (this.chordIndex + 1) % LOFI_CHORDS.length
      this.nextChordTime += BAR_SEC
    }
  }

  private startLofiScheduler() {
    if (!this.ctx) return
    this.stopLofiScheduler()
    this.nextChordTime = this.ctx.currentTime + 0.06
    this.scheduleNextChord()
    this.lofiTimer = window.setInterval(() => {
      this.scheduleNextChord()
    }, 180)
  }

  private stopLofiScheduler() {
    if (this.lofiTimer !== null) {
      window.clearInterval(this.lofiTimer)
      this.lofiTimer = null
    }
  }

  private applyGains() {
    if (!this.ctx || !this.rainGain || !this.lofiGain) return
    const now = this.ctx.currentTime
    const wantRain = this.isPlaying && (this.mode === 'rain' || this.mode === 'mix')
    const wantLofi = this.isPlaying && (this.mode === 'lofi' || this.mode === 'mix')

    this.rainGain.gain.setTargetAtTime(wantRain ? this.rainVolume * 0.55 : 0, now, 0.14)
    this.lofiGain.gain.setTargetAtTime(wantLofi ? this.lofiVolume * 0.9 : 0, now, 0.14)
  }

  async play() {
    const ctx = this.ensureContext()
    if (ctx.state === 'suspended') {
      await ctx.resume()
    }
    this.isPlaying = true
    this.applyGains()
    if (this.mode === 'lofi' || this.mode === 'mix') {
      this.startLofiScheduler()
    }
  }

  pause() {
    this.isPlaying = false
    this.stopLofiScheduler()
    this.applyGains()
  }

  setMode(nextMode: ChillAudioMode) {
    this.mode = nextMode
    this.applyGains()
    if (this.isPlaying) {
      if (nextMode === 'lofi' || nextMode === 'mix') {
        if (this.lofiTimer === null) {
          this.startLofiScheduler()
        }
      } else {
        this.stopLofiScheduler()
      }
    }
  }

  setRainVolume(v: number) {
    this.rainVolume = Math.max(0, Math.min(1, v))
    this.applyGains()
  }

  setLofiVolume(v: number) {
    this.lofiVolume = Math.max(0, Math.min(1, v))
    this.applyGains()
  }

  dispose() {
    this.pause()
    try {
      this.rainSource?.stop()
      this.rainLfo?.stop()
      void this.ctx?.close()
    } catch {
      // ignore cleanup errors
    }
    this.ctx = null
  }
}

export function playSoftPomodoroChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    const notes = [523.25, 659.25, 783.99] // C5 E5 G5 pastel triad
    const now = ctx.currentTime

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      const t = now + i * 0.16
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.linearRampToValueAtTime(0.11, t + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.8)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(t)
      osc.stop(t + 0.85)
    })

    window.setTimeout(() => {
      void ctx.close()
    }, 1400)
  } catch {
    // ignore audio chime errors
  }
}
