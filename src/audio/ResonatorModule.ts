import type { ResonatorPatch } from '../types/patch'
import { crossfadePair, smoothParam } from './audioParam'

interface ResonatorVoice {
  filter: BiquadFilterNode
  level: GainNode
}

export class ResonatorModule {
  readonly input: GainNode
  readonly output: GainNode

  private readonly voices: ResonatorVoice[]
  private readonly dry: GainNode
  private readonly processed: GainNode

  constructor(
    private readonly context: AudioContext,
    patch: ResonatorPatch,
    processedEnabled = true,
  ) {
    this.input = context.createGain()
    this.output = context.createGain()
    this.dry = context.createGain()
    this.processed = context.createGain()
    this.output.gain.value = 0.72
    this.input.connect(this.dry).connect(this.output)
    this.processed.connect(this.output)

    // The bank is two-voice ready; Phase 1 exposes the first resonator only.
    this.voices = Array.from({ length: 2 }, (_, index) => {
      const filter = context.createBiquadFilter()
      const level = context.createGain()
      filter.type = 'bandpass'
      level.gain.value = index === 0 ? patch.gain : 0
      this.input.connect(filter).connect(level).connect(this.processed)
      return { filter, level }
    })

    this.update(patch, true)
    this.setProcessed(processedEnabled, true)
  }

  update(patch: ResonatorPatch, immediate = false): void {
    this.updateVoice(0, patch, immediate)
  }

  setProcessed(enabled: boolean, immediate = false): void {
    crossfadePair(
      this.dry.gain,
      this.processed.gain,
      enabled,
      this.context.currentTime,
      immediate,
    )
  }

  updateVoice(index: 0 | 1, patch: ResonatorPatch, immediate = false): void {
    const voice = this.voices[index]
    const now = this.context.currentTime
    const safeGain = patch.gain * (1 - Math.min(patch.q, 30) / 80)

    if (immediate) {
      voice.filter.frequency.setValueAtTime(patch.frequency, now)
      voice.filter.Q.setValueAtTime(patch.q, now)
      voice.level.gain.setValueAtTime(safeGain, now)
      return
    }

    smoothParam(voice.filter.frequency, patch.frequency, now, 0.025)
    smoothParam(voice.filter.Q, patch.q, now, 0.025)
    smoothParam(voice.level.gain, safeGain, now, 0.025)
  }

  dispose(): void {
    this.input.disconnect()
    this.output.disconnect()
    this.dry.disconnect()
    this.processed.disconnect()
    this.voices.forEach(({ filter, level }) => {
      filter.disconnect()
      level.disconnect()
    })
  }
}
