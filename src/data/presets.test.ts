import { describe, expect, it } from 'vitest'
import { clonePatch, PRESETS } from './presets'
import { sanitizePatch } from '../dsp/parameters'

describe('presets', () => {
  it('provides the three Phase 1 experiments', () => {
    expect(PRESETS.map((preset) => preset.name)).toEqual([
      'Higurashi Experiment',
      'Drone',
      'Pulse Study',
    ])
  })

  it('keeps every preset inside the supported parameter ranges', () => {
    PRESETS.forEach((preset) => {
      expect(sanitizePatch(preset.patch)).toEqual(preset.patch)
    })
  })

  it('clones a patch without sharing nested state', () => {
    const first = clonePatch()
    const second = clonePatch()
    first.exciter.rate = 50
    expect(second.exciter.rate).not.toBe(first.exciter.rate)
  })
})
