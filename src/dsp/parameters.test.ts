import { describe, expect, it } from 'vitest'
import { clonePatch } from '../data/presets'
import {
  envelopeDuration,
  logRangeToNormalized,
  normalizedToLogRange,
  sanitizePatch,
} from './parameters'

describe('parameter mapping', () => {
  it('round-trips a logarithmic control position', () => {
    const normalized = 0.63
    const frequency = normalizedToLogRange(normalized, 500, 10_000)
    expect(logRangeToNormalized(frequency, 500, 10_000)).toBeCloseTo(normalized, 8)
  })

  it('clamps unsafe patch values', () => {
    const patch = clonePatch()
    patch.master.volume = 10
    patch.resonator.q = 100
    patch.exciter.rate = -20

    const safe = sanitizePatch(patch)
    expect(safe.master.volume).toBe(0.7)
    expect(safe.resonator.q).toBe(30)
    expect(safe.exciter.rate).toBe(50)
  })

  it('adds the three envelope stages', () => {
    expect(envelopeDuration({ attack: 0.3, hold: 1.2, release: 0.5, loop: false })).toBe(2)
  })
})
