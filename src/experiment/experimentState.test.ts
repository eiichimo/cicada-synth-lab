import { describe, expect, it } from 'vitest'
import {
  activateComparisonSlot,
  calculateSignalFlow,
  createComparisonState,
  createExperimentState,
  markComparisonModified,
  recallComparisonSlot,
  resolveAudioRouting,
  saveComparisonSlot,
  toggleBypass,
  toggleSolo,
} from './experimentState'

describe('experiment routing', () => {
  it('allows multiple bypasses without mutating the previous state', () => {
    const initial = createExperimentState()
    const withoutResonator = toggleBypass(initial, 'resonator')
    const withoutResonatorOrLfo = toggleBypass(withoutResonator, 'lfo')

    expect(initial.bypass).toEqual({ resonator: false, envelope: false, lfo: false })
    expect(withoutResonatorOrLfo.bypass).toEqual({
      resonator: true,
      envelope: false,
      lfo: true,
    })
  })

  it('enforces a single solo and toggles the current solo off', () => {
    const exciterSolo = toggleSolo(createExperimentState(), 'exciter')
    const lfoSolo = toggleSolo(exciterSolo, 'lfo')
    const noSolo = toggleSolo(lfoSolo, 'lfo')

    expect(exciterSolo.solo).toBe('exciter')
    expect(lfoSolo.solo).toBe('lfo')
    expect(noSolo.solo).toBeNull()
  })

  it.each([
    ['exciter', { resonatorEnabled: false, envelopeEnabled: false, lfoEnabled: false }],
    ['resonator', { resonatorEnabled: true, envelopeEnabled: false, lfoEnabled: false }],
    ['envelope', { resonatorEnabled: true, envelopeEnabled: true, lfoEnabled: false }],
    ['lfo', { resonatorEnabled: true, envelopeEnabled: false, lfoEnabled: true }],
  ] as const)('resolves the %s solo path', (solo, expected) => {
    expect(resolveAudioRouting({ ...createExperimentState(), solo })).toEqual(expected)
  })

  it('keeps explicit bypasses effective inside a solo path', () => {
    const state = toggleBypass(
      { ...createExperimentState(), solo: 'envelope' },
      'resonator',
    )
    expect(resolveAudioRouting(state)).toEqual({
      resonatorEnabled: false,
      envelopeEnabled: true,
      lfoEnabled: false,
    })
  })

  it('calculates labels for bypassed and excluded signal stages', () => {
    const bypassed = toggleBypass(createExperimentState(), 'resonator')
    expect(calculateSignalFlow(bypassed).summary).toBe(
      'EXCITER → [RESONATOR BYPASS] → ENVELOPE → LFO → MASTER',
    )

    const resonatorSolo = { ...createExperimentState(), solo: 'resonator' as const }
    const flow = calculateSignalFlow(resonatorSolo)
    expect(flow.summary).toBe('EXCITER → RESONATOR → MASTER')
    expect(flow.nodes.find((node) => node.id === 'lfo')?.state).toBe('excluded')
  })

  it('distinguishes a solo skip from an explicit bypass', () => {
    const flow = calculateSignalFlow({ ...createExperimentState(), solo: 'lfo' })
    const envelope = flow.nodes.find((node) => node.id === 'envelope')
    expect(envelope).toMatchObject({ state: 'bypassed', bypassReason: 'solo' })
  })
})

describe('A/B comparison', () => {
  it('saves and restores independent experiment snapshots', () => {
    const original = toggleBypass(createExperimentState(), 'lfo')
    const saved = saveComparisonSlot(createComparisonState(), 'A', original)
    const recalled = recallComparisonSlot(saved, 'A')

    expect(recalled).toEqual(original)
    expect(recalled).not.toBe(original)
    expect(recalled?.bypass).not.toBe(original.bypass)
  })

  it('tracks the recalled slot and clears it after a manual change', () => {
    const saved = saveComparisonSlot(createComparisonState(), 'B', createExperimentState())
    expect(activateComparisonSlot(saved, 'B').activeSlot).toBe('B')
    expect(markComparisonModified(saved).activeSlot).toBeNull()
  })

  it('keeps A and B as distinct routing conditions', () => {
    const stateA = toggleBypass(createExperimentState(), 'lfo')
    const stateB = toggleSolo(createExperimentState(), 'resonator')
    const withA = saveComparisonSlot(createComparisonState(), 'A', stateA)
    const withAAndB = saveComparisonSlot(withA, 'B', stateB)

    expect(recallComparisonSlot(withAAndB, 'A')).toEqual(stateA)
    expect(recallComparisonSlot(withAAndB, 'B')).toEqual(stateB)
  })

  it('does not recall an empty slot', () => {
    expect(recallComparisonSlot(createComparisonState(), 'A')).toBeNull()
  })
})
