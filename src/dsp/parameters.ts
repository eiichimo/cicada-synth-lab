import type { CicadaPatch } from '../types/patch'

export const PARAMETER_LIMITS = {
  exciterRate: { min: 50, max: 1000 },
  exciterLevel: { min: 0, max: 1 },
  pulseWidth: { min: 0.08, max: 3 },
  jitter: { min: 0, max: 0.35 },
  resonatorFrequency: { min: 500, max: 10_000 },
  resonatorQ: { min: 0.5, max: 30 },
  resonatorGain: { min: 0, max: 1 },
  lfoRate: { min: 0.1, max: 50 },
  lfoDepth: { min: 0, max: 1 },
  attack: { min: 0.01, max: 5 },
  hold: { min: 0.05, max: 8 },
  release: { min: 0.05, max: 8 },
  masterVolume: { min: 0, max: 0.7 },
} as const

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function normalizedToLogRange(normalized: number, min: number, max: number): number {
  const position = clamp(normalized, 0, 1)
  return min * Math.pow(max / min, position)
}

export function logRangeToNormalized(value: number, min: number, max: number): number {
  const safeValue = clamp(value, min, max)
  return Math.log(safeValue / min) / Math.log(max / min)
}

export function sanitizePatch(patch: CicadaPatch): CicadaPatch {
  const limits = PARAMETER_LIMITS
  return {
    exciter: {
      rate: clamp(patch.exciter.rate, limits.exciterRate.min, limits.exciterRate.max),
      level: clamp(patch.exciter.level, limits.exciterLevel.min, limits.exciterLevel.max),
      pulseWidth: clamp(patch.exciter.pulseWidth, limits.pulseWidth.min, limits.pulseWidth.max),
      jitter: clamp(patch.exciter.jitter, limits.jitter.min, limits.jitter.max),
    },
    resonator: {
      frequency: clamp(
        patch.resonator.frequency,
        limits.resonatorFrequency.min,
        limits.resonatorFrequency.max,
      ),
      q: clamp(patch.resonator.q, limits.resonatorQ.min, limits.resonatorQ.max),
      gain: clamp(patch.resonator.gain, limits.resonatorGain.min, limits.resonatorGain.max),
    },
    lfo: {
      waveform: patch.lfo.waveform,
      rate: clamp(patch.lfo.rate, limits.lfoRate.min, limits.lfoRate.max),
      depth: clamp(patch.lfo.depth, limits.lfoDepth.min, limits.lfoDepth.max),
    },
    envelope: {
      attack: clamp(patch.envelope.attack, limits.attack.min, limits.attack.max),
      hold: clamp(patch.envelope.hold, limits.hold.min, limits.hold.max),
      release: clamp(patch.envelope.release, limits.release.min, limits.release.max),
      loop: patch.envelope.loop,
    },
    master: {
      volume: clamp(patch.master.volume, limits.masterVolume.min, limits.masterVolume.max),
      muted: patch.master.muted,
    },
  }
}

export function envelopeDuration(patch: CicadaPatch['envelope']): number {
  return patch.attack + patch.hold + patch.release
}
