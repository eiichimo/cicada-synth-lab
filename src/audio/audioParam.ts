export function smoothParam(
  param: AudioParam,
  value: number,
  now: number,
  timeConstant = 0.018,
): void {
  param.cancelScheduledValues(now)
  param.setTargetAtTime(value, now, timeConstant)
}

export function holdParam(param: AudioParam, now: number): void {
  if (typeof param.cancelAndHoldAtTime === 'function') {
    param.cancelAndHoldAtTime(now)
    return
  }

  const current = param.value
  param.cancelScheduledValues(now)
  param.setValueAtTime(current, now)
}

export function crossfadePair(
  dry: AudioParam,
  processed: AudioParam,
  processedEnabled: boolean,
  now: number,
  immediate = false,
  duration = 0.025,
): void {
  const dryTarget = processedEnabled ? 0 : 1
  const processedTarget = processedEnabled ? 1 : 0

  if (immediate) {
    dry.setValueAtTime(dryTarget, now)
    processed.setValueAtTime(processedTarget, now)
    return
  }

  holdParam(dry, now)
  holdParam(processed, now)
  dry.linearRampToValueAtTime(dryTarget, now + duration)
  processed.linearRampToValueAtTime(processedTarget, now + duration)
}
