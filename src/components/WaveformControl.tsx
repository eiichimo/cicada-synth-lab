import { AudioWaveform, Minus, Triangle, Waves } from 'lucide-react'
import { LFO_WAVEFORMS, type LfoWaveform } from '../types/patch'

interface WaveformControlProps {
  value: LfoWaveform
  onChange: (waveform: LfoWaveform) => void
}

const ICONS = {
  sine: Waves,
  triangle: Triangle,
  square: AudioWaveform,
  sawtooth: Minus,
}

export function WaveformControl({ value, onChange }: WaveformControlProps) {
  return (
    <div className="waveform-control">
      <span className="waveform-control__label">WAVEFORM</span>
      <div className="segmented-control" role="radiogroup" aria-label="LFO waveform">
        {LFO_WAVEFORMS.map((waveform) => {
          const Icon = ICONS[waveform]
          return (
            <button
              key={waveform}
              type="button"
              role="radio"
              aria-checked={waveform === value}
              className={waveform === value ? 'is-active' : ''}
              onClick={() => onChange(waveform)}
              title={waveform}
            >
              <Icon aria-hidden="true" size={17} strokeWidth={1.8} />
              <span>{waveform}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
