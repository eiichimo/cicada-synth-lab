import { Save } from 'lucide-react'
import type {
  ComparisonSlot,
  ComparisonState,
  ExperimentState,
} from '../types/experiment'

interface ExperimentConsoleProps {
  experiment: ExperimentState
  comparison: ComparisonState
  onSelect: (slot: ComparisonSlot) => void
  onStore: (slot: ComparisonSlot) => void
}

export function ExperimentConsole({
  experiment,
  comparison,
  onSelect,
  onStore,
}: ExperimentConsoleProps) {
  const bypassed = Object.entries(experiment.bypass)
    .filter(([, value]) => value)
    .map(([module]) => module.toUpperCase())
  const currentLabel = experiment.solo ? `SOLO: ${experiment.solo.toUpperCase()}` : 'FULL CHAIN'
  const bypassLabel = bypassed.length ? `BYPASS: ${bypassed.join(' + ')}` : 'NO BYPASS'

  return (
    <section className="experiment-console" aria-label="Experiment A/B comparison">
      <header>
        <span>MODULE EXPERIMENT</span>
        <strong>{currentLabel}</strong>
        <small>{bypassLabel}</small>
      </header>

      <div className="comparison-bank">
        <span className="comparison-bank__label">COMPARE</span>
        {(['A', 'B'] as ComparisonSlot[]).map((slot) => {
          const stored = comparison.slots[slot] !== null
          const active = comparison.activeSlot === slot
          return (
            <div className="comparison-slot" key={slot}>
              <button
                type="button"
                className="comparison-slot__recall"
                aria-pressed={active}
                onClick={() => onSelect(slot)}
                title={stored ? `Recall ${slot}` : `Store current state in ${slot}`}
              >
                {slot}
              </button>
              <button
                type="button"
                className="comparison-slot__store"
                onClick={() => onStore(slot)}
                aria-label={`Store current state in ${slot}`}
                title={`Store current state in ${slot}`}
              >
                <Save size={15} aria-hidden="true" />
              </button>
              <span>{active ? 'ACTIVE' : stored ? 'STORED' : 'EMPTY'}</span>
            </div>
          )
        })}
      </div>
    </section>
  )
}
