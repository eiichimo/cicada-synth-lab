import type { EnvelopePatch, LfoPatch } from '../types/patch'
import type { ResolvedAudioRouting } from '../types/experiment'
import { crossfadePair, holdParam, smoothParam } from './audioParam'

export class VcaModule {
  readonly input: GainNode
  readonly output: GainNode

  private readonly envelopeControl: GainNode
  private readonly envelopeDry: GainNode
  private readonly envelopeProcessed: GainNode
  private readonly envelopeOutput: GainNode
  private readonly lfoModulated: GainNode
  private readonly lfoDry: GainNode
  private readonly lfoProcessed: GainNode
  private readonly lfo: OscillatorNode
  private readonly lfoDepth: GainNode

  constructor(
    private readonly context: AudioContext,
    lfoPatch: LfoPatch,
    routing: ResolvedAudioRouting,
  ) {
    this.input = context.createGain()
    this.output = context.createGain()
    this.envelopeControl = context.createGain()
    this.envelopeDry = context.createGain()
    this.envelopeProcessed = context.createGain()
    this.envelopeOutput = context.createGain()
    this.lfoModulated = context.createGain()
    this.lfoDry = context.createGain()
    this.lfoProcessed = context.createGain()
    this.lfo = context.createOscillator()
    this.lfoDepth = context.createGain()

    this.envelopeControl.gain.value = 0
    this.output.gain.value = 0.82
    this.input.connect(this.envelopeDry).connect(this.envelopeOutput)
    this.input
      .connect(this.envelopeControl)
      .connect(this.envelopeProcessed)
      .connect(this.envelopeOutput)
    this.envelopeOutput.connect(this.lfoDry).connect(this.output)
    this.envelopeOutput.connect(this.lfoModulated).connect(this.lfoProcessed).connect(this.output)
    this.lfo.connect(this.lfoDepth).connect(this.lfoModulated.gain)
    this.updateLfo(lfoPatch, true)
    this.setRouting(routing, true)
    this.lfo.start()
  }

  updateLfo(patch: LfoPatch, immediate = false): void {
    const now = this.context.currentTime
    const modulationAmount = patch.depth * 0.5
    this.lfo.type = patch.waveform

    if (immediate) {
      this.lfo.frequency.setValueAtTime(patch.rate, now)
      this.lfoDepth.gain.setValueAtTime(modulationAmount, now)
      this.lfoModulated.gain.setValueAtTime(1 - modulationAmount, now)
      return
    }

    smoothParam(this.lfo.frequency, patch.rate, now)
    smoothParam(this.lfoDepth.gain, modulationAmount, now)
    smoothParam(this.lfoModulated.gain, 1 - modulationAmount, now)
  }

  setRouting(routing: ResolvedAudioRouting, immediate = false): void {
    const now = this.context.currentTime
    crossfadePair(
      this.envelopeDry.gain,
      this.envelopeProcessed.gain,
      routing.envelopeEnabled,
      now,
      immediate,
    )
    crossfadePair(
      this.lfoDry.gain,
      this.lfoProcessed.gain,
      routing.lfoEnabled,
      now,
      immediate,
    )
  }

  trigger(envelope: EnvelopePatch, startAt = this.context.currentTime): void {
    const gain = this.envelopeControl.gain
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
    holdParam(this.envelopeControl.gain, now)
    this.envelopeControl.gain.linearRampToValueAtTime(0, now + releaseSeconds)
  }

  dispose(): void {
    this.lfo.stop()
    this.lfo.disconnect()
    this.lfoDepth.disconnect()
    this.input.disconnect()
    this.envelopeControl.disconnect()
    this.envelopeDry.disconnect()
    this.envelopeProcessed.disconnect()
    this.envelopeOutput.disconnect()
    this.lfoModulated.disconnect()
    this.lfoDry.disconnect()
    this.lfoProcessed.disconnect()
    this.output.disconnect()
  }
}
