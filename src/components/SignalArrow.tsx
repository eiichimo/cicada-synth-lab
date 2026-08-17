import { ArrowDown, ArrowRight } from 'lucide-react'

export function SignalArrow({ label }: { label: string }) {
  return (
    <div className="signal-arrow" aria-label={label}>
      <span className="signal-arrow__line" aria-hidden="true" />
      <ArrowRight className="signal-arrow__desktop" size={19} aria-hidden="true" />
      <ArrowDown className="signal-arrow__mobile" size={19} aria-hidden="true" />
    </div>
  )
}
