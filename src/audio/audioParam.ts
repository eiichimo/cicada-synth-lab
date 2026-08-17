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
