import type { CSSProperties } from 'react'
import { logRangeToNormalized, normalizedToLogRange } from '../dsp/parameters'

interface ParameterControlProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  unit?: string
  decimals?: number
  scale?: 'linear' | 'log'
}

export function ParameterControl({
  label,
  value,
  min,
  max,
  step,
  onChange,
  unit = '',
  decimals = 0,
  scale = 'linear',
}: ParameterControlProps) {
  const sliderValue = scale === 'log' ? logRangeToNormalized(value, min, max) * 1000 : value
  const sliderMin = scale === 'log' ? 0 : min
  const sliderMax = scale === 'log' ? 1000 : max
  const sliderStep = scale === 'log' ? 1 : step
  const percent = ((sliderValue - sliderMin) / (sliderMax - sliderMin)) * 100

  const handleChange = (rawValue: number) => {
    const nextValue =
      scale === 'log' ? normalizedToLogRange(rawValue / 1000, min, max) : rawValue
    const roundedValue = Math.round(nextValue / step) * step
    onChange(Number(roundedValue.toFixed(Math.max(decimals, 4))))
  }

  return (
    <label className="parameter-control">
      <span className="parameter-control__topline">
        <span>{label}</span>
        <output>
          {value.toFixed(decimals)} <small>{unit}</small>
        </output>
      </span>
      <input
        type="range"
        aria-label={label}
        min={sliderMin}
        max={sliderMax}
        step={sliderStep}
        value={sliderValue}
        onChange={(event) => handleChange(Number(event.currentTarget.value))}
        style={{ '--range-fill': `${percent}%` } as CSSProperties}
      />
      <span className="parameter-control__scale" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </span>
    </label>
  )
}
