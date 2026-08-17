import { clamp } from './parameters'

export interface PulseTrainOptions {
  sampleRate: number
  duration: number
  rate: number
  pulseWidthMs: number
  jitter: number
  seed?: number
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296
  }
}

export function generatePulseTrain(options: PulseTrainOptions): Float32Array {
  const { sampleRate, duration, rate, pulseWidthMs } = options
  const length = Math.max(1, Math.floor(sampleRate * duration))
  const output = new Float32Array(length)
  const random = mulberry32(options.seed ?? 0xc1cada)
  const jitter = clamp(options.jitter, 0, 0.45)
  const pulseLength = Math.max(1, Math.round((pulseWidthMs / 1000) * sampleRate))
  const baseInterval = sampleRate / rate
  let cursor = Math.max(pulseLength, Math.round(baseInterval * 0.25))

  while (cursor < length - pulseLength) {
    for (let index = 0; index < pulseLength; index += 1) {
      const phase = index / pulseLength
      const envelope = Math.sin(Math.PI * phase)
      const bipolarClick = phase < 0.45 ? 1 : -0.42
      output[Math.floor(cursor) + index] += envelope * bipolarClick
    }

    const deviation = (random() * 2 - 1) * jitter
    cursor += Math.max(pulseLength + 1, baseInterval * (1 + deviation))
  }

  return output
}
