import { generatePulseTrain } from '../dsp/pulseTrain'
import type { ExciterPatch } from '../types/patch'
import { smoothParam } from './audioParam'

const BUFFER_DURATION_SECONDS = 2

export class ExciterModule {
  readonly output: GainNode

  private source: AudioBufferSourceNode | null = null
  private timbreKey = ''

  constructor(
    private readonly context: AudioContext,
    patch: ExciterPatch,
  ) {
    this.output = context.createGain()
    this.output.gain.value = 0
    this.update(patch, true)
  }

  update(patch: ExciterPatch, immediate = false): void {
    const now = this.context.currentTime
    if (immediate) {
      this.output.gain.setValueAtTime(patch.level * 0.55, now)
    } else {
      smoothParam(this.output.gain, patch.level * 0.55, now)
    }

    const nextTimbreKey = `${patch.rate}:${patch.pulseWidth}:${patch.jitter}`
    if (nextTimbreKey === this.timbreKey) return

    this.timbreKey = nextTimbreKey
    const data = generatePulseTrain({
      sampleRate: this.context.sampleRate,
      duration: BUFFER_DURATION_SECONDS,
      rate: patch.rate,
      pulseWidthMs: patch.pulseWidth,
      jitter: patch.jitter,
      seed: 0xc1cada + Math.round(patch.rate * 17),
    })
    const buffer = this.context.createBuffer(1, data.length, this.context.sampleRate)
    buffer.getChannelData(0).set(data)

    const nextSource = this.context.createBufferSource()
    nextSource.buffer = buffer
    nextSource.loop = true
    nextSource.connect(this.output)
    nextSource.start(now)

    const previousSource = this.source
    this.source = nextSource
    if (previousSource) {
      previousSource.stop(now + 0.015)
      previousSource.disconnect()
    }
  }

  dispose(): void {
    this.source?.stop()
    this.source?.disconnect()
    this.output.disconnect()
  }
}
