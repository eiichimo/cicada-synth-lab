import type { EnvelopePatch, LfoPatch } from '../types/patch'
import { holdParam, smoothParam } from './audioParam'

export class VcaModule {
  readonly input: GainNode
  readonly output: GainNode

  private readonly envelopeGain: GainNode
  private readonly lfoGain: GainNode
  private readonly lfo: OscillatorNode
  private readonly lfoDepth: GainNode

  constructor(
    private readonly context: AudioContext,
    lfoPatch: LfoPatch,
  ) {
    this.input = context.createGain()
    this.output = context.createGain()
    this.envelopeGain = context.createGain()
    this.lfoGain = context.createGain()
    this.lfo = context.createOscillator()
    this.lfoDepth = context.createGain()

    this.envelopeGain.gain.value = 0
    this.output.gain.value = 0.82
    this.input.connect(this.envelopeGain).connect(this.lfoGain).connect(this.output)
    this.lfo.connect(this.lfoDepth).connect(this.lfoGain.gain)
    this.updateLfo(lfoPatch, true)
    this.lfo.start()
  }

  updateLfo(patch: LfoPatch, immediate = false): void {
    const now = this.context.currentTime
    const modulationAmount = patch.depth * 0.5
    this.lfo.type = patch.waveform

    if (immediate) {
      this.lfo.frequency.setValueAtTime(patch.rate, now)
      this.lfoDepth.gain.setValueAtTime(modulationAmount, now)
      this.lfoGain.gain.setValueAtTime(1 - modulationAmount, now)
      return
    }

    smoothParam(this.lfo.frequency, patch.rate, now)
    smoothParam(this.lfoDepth.gain, modulationAmount, now)
    smoothParam(this.lfoGain.gain, 1 - modulationAmount, now)
  }

  trigger(envelope: EnvelopePatch, startAt = this.context.currentTime): void {
    const gain = this.envelopeGain.gain
    holdParam(gain, startAt)
    gain.linearRampToValueAtTime(1, startAt + envelope.attack)
    gain.setValueAtTime(1, startAt + envelope.attack + envelope.hold)
    gain.linearRampToValueAtTime(
      0,
      startAt + envelope.attack + envelope.hold + envelope.release,
    )
  }

  stop(releaseSeconds = 0.08): void {
    const now = this.context.currentTime
    holdParam(this.envelopeGain.gain, now)
    this.envelopeGain.gain.linearRampToValueAtTime(0, now + releaseSeconds)
  }

  dispose(): void {
    this.lfo.stop()
    this.lfo.disconnect()
    this.lfoDepth.disconnect()
    this.input.disconnect()
    this.envelopeGain.disconnect()
    this.lfoGain.disconnect()
    this.output.disconnect()
  }
}
