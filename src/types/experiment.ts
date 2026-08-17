export const EXPERIMENT_MODULES = ['exciter', 'resonator', 'envelope', 'lfo'] as const
export const BYPASSABLE_MODULES = ['resonator', 'envelope', 'lfo'] as const
export const COMPARISON_SLOTS = ['A', 'B'] as const

export type ExperimentModuleId = (typeof EXPERIMENT_MODULES)[number]
export type BypassableModuleId = (typeof BYPASSABLE_MODULES)[number]
export type ComparisonSlot = (typeof COMPARISON_SLOTS)[number]

export interface ExperimentState {
  bypass: Record<BypassableModuleId, boolean>
  solo: ExperimentModuleId | null
}

export interface ComparisonState {
  slots: Record<ComparisonSlot, ExperimentState | null>
  activeSlot: ComparisonSlot | null
}

export interface ResolvedAudioRouting {
  resonatorEnabled: boolean
  envelopeEnabled: boolean
  lfoEnabled: boolean
}

export type SignalNodeState = 'active' | 'bypassed' | 'excluded'

export interface SignalFlowNode {
  id: ExperimentModuleId | 'master'
  label: string
  state: SignalNodeState
  isSolo: boolean
  bypassReason?: 'manual' | 'solo'
}

export interface SignalFlow {
  nodes: SignalFlowNode[]
  summary: string
}
