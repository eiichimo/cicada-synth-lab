import type { MasterPatch } from '../types/patch'
import { smoothParam } from './audioParam'

export class MasterModule {
  readonly input: GainNode
  readonly analyser: AnalyserNode

  private readonly volume: GainNode
  private readonly compressor: DynamicsCompressorNode

  constructor(
    private readonly context: AudioContext,
    patch: MasterPatch,
  ) {
    this.input = context.createGain()
    this.volume = context.createGain()
    this.compressor = context.createDynamicsCompressor()
    this.analyser = context.createAnalyser()

    this.input.gain.value = 0.72
    this.compressor.threshold.value = -20
    this.compressor.knee.value = 18
    this.compressor.ratio.value = 8
    this.compressor.attack.value = 0.004
    this.compressor.release.value = 0.18
    this.analyser.fftSize = 2048
    this.analyser.smoothingTimeConstant = 0.76

    this.input
      .connect(this.volume)
      .connect(this.compressor)
      .connect(this.analyser)
      .connect(context.destination)
    this.update(patch, true)
  }

  update(patch: MasterPatch, immediate = false): void {
    const now = this.context.currentTime
    const target = patch.muted ? 0 : patch.volume
    if (immediate) {
      this.volume.gain.setValueAtTime(target, now)
    } else {
      smoothParam(this.volume.gain, target, now, 0.025)
    }
  }

  dispose(): void {
    this.input.disconnect()
    this.volume.disconnect()
    this.compressor.disconnect()
    this.analyser.disconnect()
  }
}
