import type { ReactNode } from 'react'

interface ModulePanelProps {
  id: string
  index: string
  title: string
  subtitle: string
  tone?: 'source' | 'filter' | 'control' | 'output'
  children: ReactNode
  className?: string
  state?: 'active' | 'bypassed' | 'excluded' | 'solo'
  stateLabel?: string
}

export function ModulePanel({
  id,
  index,
  title,
  subtitle,
  tone = 'control',
  children,
  className = '',
  state = 'active',
  stateLabel = 'ACTIVE',
}: ModulePanelProps) {
  return (
    <section
      className={`module-panel module-panel--${tone} module-panel--state-${state} ${className}`}
      aria-labelledby={id}
      data-module-state={state}
    >
      <header className="module-panel__header">
        <span className="module-panel__index">{index}</span>
        <div>
          <h2 id={id}>{title}</h2>
          <p>{subtitle}</p>
        </div>
        <span className="module-panel__state">{stateLabel}</span>
        <span className="module-panel__screw" aria-hidden="true" />
      </header>
      <div className="module-panel__body">{children}</div>
    </section>
  )
}
