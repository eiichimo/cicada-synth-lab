import { holdParam } from './audioParam'

const EDGE_FADE_SECONDS = 0.015

export class AuditionGate {
  readonly input: GainNode
  readonly output: GainNode

  constructor(private readonly context: AudioContext) {
    this.input = context.createGain()
    this.output = context.createGain()
    this.output.gain.value = 0
    this.input.connect(this.output)
  }

  trigger(duration: number, startAt = this.context.currentTime): void {
    const gain = this.output.gain
    const endAt = startAt + duration
    holdParam(gain, startAt)
    gain.linearRampToValueAtTime(1, startAt + EDGE_FADE_SECONDS)
    gain.setValueAtTime(1, Math.max(startAt + EDGE_FADE_SECONDS, endAt - EDGE_FADE_SECONDS))
    gain.linearRampToValueAtTime(0, endAt)
  }

  stop(): void {
    const now = this.context.currentTime
    holdParam(this.output.gain, now)
    this.output.gain.linearRampToValueAtTime(0, now + EDGE_FADE_SECONDS)
  }

  dispose(): void {
    this.input.disconnect()
    this.output.disconnect()
  }
}
