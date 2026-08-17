export const LFO_WAVEFORMS = ['sine', 'triangle', 'square', 'sawtooth'] as const

export type LfoWaveform = (typeof LFO_WAVEFORMS)[number]

export interface ExciterPatch {
  rate: number
  level: number
  pulseWidth: number
  jitter: number
}

export interface ResonatorPatch {
  frequency: number
  q: number
  gain: number
}

export interface LfoPatch {
  waveform: LfoWaveform
  rate: number
  depth: number
}

export interface EnvelopePatch {
  attack: number
  hold: number
  release: number
  loop: boolean
}

export interface MasterPatch {
  volume: number
  muted: boolean
}

export interface CicadaPatch {
  exciter: ExciterPatch
  resonator: ResonatorPatch
  lfo: LfoPatch
  envelope: EnvelopePatch
  master: MasterPatch
}

export type PatchSection = keyof CicadaPatch

export interface Preset {
  id: string
  name: string
  note: string
  patch: CicadaPatch
}
