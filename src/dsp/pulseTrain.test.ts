import { describe, expect, it } from 'vitest'
import { generatePulseTrain } from './pulseTrain'

describe('generatePulseTrain', () => {
  it('creates short bipolar excitations separated by silence', () => {
    const data = generatePulseTrain({
      sampleRate: 8_000,
      duration: 1,
      rate: 100,
      pulseWidthMs: 0.5,
      jitter: 0,
    })

    const activeSamples = data.filter((sample) => sample !== 0)
    expect(data).toHaveLength(8_000)
    expect(activeSamples.length).toBeGreaterThan(200)
    expect(activeSamples.length).toBeLessThan(600)
    expect(Math.max(...data)).toBeLessThanOrEqual(1)
    expect(Math.min(...data)).toBeGreaterThanOrEqual(-0.42)
  })

  it('is deterministic when given a seed', () => {
    const options = {
      sampleRate: 4_000,
      duration: 0.5,
      rate: 90,
      pulseWidthMs: 1,
      jitter: 0.2,
      seed: 42,
    }
    expect(generatePulseTrain(options)).toEqual(generatePulseTrain(options))
  })
})
