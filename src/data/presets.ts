import type { Preset } from '../types/patch'

export const PRESETS: readonly Preset[] = [
  {
    id: 'higurashi-experiment',
    name: 'Higurashi Experiment',
    note: 'Fast pulses through a narrow body resonance, grouped by square-wave amplitude modulation.',
    patch: {
      exciter: { rate: 330, level: 0.62, pulseWidth: 0.34, jitter: 0.018 },
      resonator: { frequency: 4150, q: 14, gain: 0.62 },
      lfo: { waveform: 'square', rate: 11.2, depth: 0.86 },
      envelope: { attack: 0.42, hold: 2.5, release: 1.35, loop: false },
      master: { volume: 0.22, muted: false },
    },
  },
  {
    id: 'drone',
    name: 'Drone',
    note: 'A nearly continuous resonance for inspecting the body filter in isolation.',
    patch: {
      exciter: { rate: 410, level: 0.5, pulseWidth: 0.5, jitter: 0 },
      resonator: { frequency: 3650, q: 18, gain: 0.56 },
      lfo: { waveform: 'sine', rate: 0.7, depth: 0.08 },
      envelope: { attack: 0.8, hold: 5, release: 1.6, loop: true },
      master: { volume: 0.18, muted: false },
    },
  },
  {
    id: 'pulse-study',
    name: 'Pulse Study',
    note: 'A broad, low-Q resonance that leaves the individual tymbal-like impulses exposed.',
    patch: {
      exciter: { rate: 118, level: 0.68, pulseWidth: 0.72, jitter: 0.04 },
      resonator: { frequency: 2250, q: 2.4, gain: 0.7 },
      lfo: { waveform: 'triangle', rate: 2.2, depth: 0.18 },
      envelope: { attack: 0.08, hold: 3.2, release: 0.7, loop: false },
      master: { volume: 0.2, muted: false },
    },
  },
] as const

export const DEFAULT_PATCH = PRESETS[0].patch

export function clonePatch(patch = DEFAULT_PATCH) {
  return structuredClone(patch)
}
