import type { SignalFlow } from '../types/experiment'

export function ExperimentFlow({ flow }: { flow: SignalFlow }) {
  return (
    <section className="experiment-flow" aria-label="Current experiment signal flow">
      <ol>
        {flow.nodes.map((node) => {
          const stateLabel = node.isSolo
            ? node.state === 'bypassed'
              ? 'SOLO / BYPASS'
              : 'SOLO OUT'
            : node.state === 'excluded'
              ? 'OUT OF PATH'
              : node.bypassReason === 'solo'
                ? 'SOLO SKIP'
              : node.state.toUpperCase()
          return (
            <li
              key={node.id}
              className={`experiment-flow__node experiment-flow__node--${node.state} ${node.isSolo ? 'is-solo' : ''}`}
            >
              <span>{node.label}</span>
              <small>{stateLabel}</small>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
