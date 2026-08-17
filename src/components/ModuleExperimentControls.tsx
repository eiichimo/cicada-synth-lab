import { Headphones, PowerOff } from 'lucide-react'
import type { BypassableModuleId, ExperimentModuleId } from '../types/experiment'

interface ModuleExperimentControlsProps {
  module: ExperimentModuleId
  solo: boolean
  bypassed?: boolean
  onToggleSolo: (module: ExperimentModuleId) => void
  onToggleBypass?: (module: BypassableModuleId) => void
}

export function ModuleExperimentControls({
  module,
  solo,
  bypassed,
  onToggleSolo,
  onToggleBypass,
}: ModuleExperimentControlsProps) {
  return (
    <div className="module-experiment-controls" aria-label={`${module} experiment controls`}>
      <button
        type="button"
        className="module-state-button module-state-button--solo"
        aria-pressed={solo}
        onClick={() => onToggleSolo(module)}
      >
        <Headphones size={15} aria-hidden="true" />
        <span>SOLO</span>
      </button>
      {onToggleBypass && module !== 'exciter' && (
        <button
          type="button"
          className="module-state-button module-state-button--bypass"
          aria-pressed={bypassed}
          onClick={() => onToggleBypass(module)}
        >
          <PowerOff size={15} aria-hidden="true" />
          <span>BYPASS</span>
        </button>
      )}
    </div>
  )
}
