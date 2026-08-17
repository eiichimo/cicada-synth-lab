import type {
  BypassableModuleId,
  ComparisonSlot,
  ComparisonState,
  ExperimentModuleId,
  ExperimentState,
  ResolvedAudioRouting,
  SignalFlow,
  SignalFlowNode,
} from '../types/experiment'

export function createExperimentState(): ExperimentState {
  return {
    bypass: {
      resonator: false,
      envelope: false,
      lfo: false,
    },
    solo: null,
  }
}

export function copyExperimentState(state: ExperimentState): ExperimentState {
  return {
    bypass: { ...state.bypass },
    solo: state.solo,
  }
}

export function toggleBypass(
  state: ExperimentState,
  module: BypassableModuleId,
): ExperimentState {
  return {
    ...state,
    bypass: {
      ...state.bypass,
      [module]: !state.bypass[module],
    },
  }
}

export function toggleSolo(state: ExperimentState, module: ExperimentModuleId): ExperimentState {
  return {
    ...state,
    solo: state.solo === module ? null : module,
  }
}

export function resolveAudioRouting(state: ExperimentState): ResolvedAudioRouting {
  const active = {
    resonatorEnabled: !state.bypass.resonator,
    envelopeEnabled: !state.bypass.envelope,
    lfoEnabled: !state.bypass.lfo,
  }

  switch (state.solo) {
    case 'exciter':
      return { resonatorEnabled: false, envelopeEnabled: false, lfoEnabled: false }
    case 'resonator':
      return { ...active, envelopeEnabled: false, lfoEnabled: false }
    case 'envelope':
      return { ...active, lfoEnabled: false }
    case 'lfo':
      return { ...active, envelopeEnabled: false }
    default:
      return active
  }
}

function isIncluded(module: ExperimentModuleId, solo: ExperimentModuleId | null): boolean {
  if (!solo) return true
  if (module === 'exciter') return true
  if (solo === 'exciter') return false
  if (module === 'resonator') return true
  if (solo === 'resonator') return false
  if (module === 'envelope') return solo === 'envelope' || solo === 'lfo'
  return solo === 'lfo'
}

export function calculateSignalFlow(state: ExperimentState): SignalFlow {
  const routing = resolveAudioRouting(state)
  const processing = {
    exciter: true,
    resonator: routing.resonatorEnabled,
    envelope: routing.envelopeEnabled,
    lfo: routing.lfoEnabled,
  }
  const labels: Record<ExperimentModuleId, string> = {
    exciter: 'EXCITER',
    resonator: 'RESONATOR',
    envelope: 'ENVELOPE',
    lfo: 'LFO',
  }
  const manualBypass: Record<ExperimentModuleId, boolean> = {
    exciter: false,
    resonator: state.bypass.resonator,
    envelope: state.bypass.envelope,
    lfo: state.bypass.lfo,
  }

  const nodes: SignalFlowNode[] = (
    ['exciter', 'resonator', 'envelope', 'lfo'] as ExperimentModuleId[]
  ).map((id) => {
    const included = isIncluded(id, state.solo)
    return {
      id,
      label: labels[id],
      state: !included ? 'excluded' : processing[id] ? 'active' : 'bypassed',
      isSolo: state.solo === id,
      bypassReason:
        included && !processing[id] ? (manualBypass[id] ? 'manual' : 'solo') : undefined,
    }
  })

  nodes.push({ id: 'master', label: 'MASTER', state: 'active', isSolo: false })

  const summary = nodes
    .filter((node) => node.state !== 'excluded')
    .map((node) => (node.state === 'bypassed' ? `[${node.label} BYPASS]` : node.label))
    .join(' → ')

  return { nodes, summary }
}

export function createComparisonState(): ComparisonState {
  return {
    slots: { A: null, B: null },
    activeSlot: null,
  }
}

export function saveComparisonSlot(
  comparison: ComparisonState,
  slot: ComparisonSlot,
  experiment: ExperimentState,
): ComparisonState {
  return {
    slots: {
      ...comparison.slots,
      [slot]: copyExperimentState(experiment),
    },
    activeSlot: slot,
  }
}

export function recallComparisonSlot(
  comparison: ComparisonState,
  slot: ComparisonSlot,
): ExperimentState | null {
  const snapshot = comparison.slots[slot]
  return snapshot ? copyExperimentState(snapshot) : null
}

export function activateComparisonSlot(
  comparison: ComparisonState,
  slot: ComparisonSlot,
): ComparisonState {
  return comparison.slots[slot] ? { ...comparison, activeSlot: slot } : comparison
}

export function markComparisonModified(comparison: ComparisonState): ComparisonState {
  return comparison.activeSlot ? { ...comparison, activeSlot: null } : comparison
}
