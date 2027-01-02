export type SliderOrientation = 'horizontal' | 'vertical'
export type SliderDirection = 'ltr' | 'rtl'
export type SliderThumbAlignment = 'contain' | 'overflow'
export type SliderSide = 'top' | 'right' | 'bottom' | 'left'

export interface SliderOrientationInfo {
  /** Edge that the track's minimum side starts from. */
  startEdge: SliderSide
  /** Edge that the track's maximum side ends at. */
  endEdge: SliderSide
  /** Positive when values increase along the pointer's positive axis. */
  direction: 1 | -1
  /** Dimension used for pointer math. */
  size: 'width' | 'height'
}

export function clamp(
  value: number,
  min: number = Number.NEGATIVE_INFINITY,
  max: number = Number.POSITIVE_INFINITY,
): number {
  return Math.min(max, Math.max(min, value))
}

/**
 * Number of decimal places in `value`, including exponent notation
 * (`1.5e-7` has 8). Mirrors the helper used by Reka's slider arithmetic.
 */
export function getDecimalCount(value: number): number {
  const [coefficient, exponent = '0'] = String(value).split('e')
  const fractionDigits = coefficient.split('.')[1]?.length ?? 0
  return Math.max(0, fractionDigits - Number(exponent))
}

export function roundValue(value: number, decimalCount: number): number {
  const rounder = 10 ** decimalCount
  const scaled = value * rounder
  return Number.isFinite(scaled) ? Math.round(scaled) / rounder : value
}

export function isSecondaryMouseButton(event: PointerEvent): boolean {
  return event.pointerType === 'mouse' && event.button !== 0
}

export function getNextSortedValues(
  prevValues: number[] = [],
  nextValue: number,
  atIndex: number,
): number[] {
  const nextValues = [...prevValues]
  nextValues[atIndex] = nextValue
  return nextValues.sort((a, b) => a - b)
}

export function convertValueToPercentage(
  value: number,
  min: number,
  max: number,
): number {
  const maxSteps = max - min
  if (!Number.isFinite(maxSteps) || maxSteps <= 0) return 0
  const percentPerStep = 100 / maxSteps
  return clamp(percentPerStep * (value - min), 0, 100)
}

/**
 * Returns an accessible label for a thumb when there are two or more thumbs.
 */
export function getLabel(
  index: number,
  totalValues: number,
): string | undefined {
  if (totalValues > 2) return `Value ${index + 1} of ${totalValues}`
  if (totalValues === 2) {
    if (index === 0) return 'Minimum'
    if (index === 1) return 'Maximum'
  }
  return undefined
}

/**
 * Index of the value closest to `nextValue`; a single value always wins.
 */
export function getClosestValueIndex(
  values: number[],
  nextValue: number,
): number {
  if (values.length <= 1) return 0
  const distances = values.map((value) => Math.abs(value - nextValue))
  const closestDistance = Math.min(...distances)
  return distances.indexOf(closestDistance)
}

/**
 * Offsets a thumb's centre so that contain-aligned thumbs stay inside the
 * track at both extremes.
 */
export function getThumbInBoundsOffset(
  width: number,
  left: number,
  direction: number,
): number {
  const halfWidth = width / 2
  const offset = linearScale([0, 50], [0, halfWidth])
  return (halfWidth - offset(left) * direction) * direction
}

export function getStepsBetweenValues(values: number[]): number[] {
  return values.slice(0, -1).map((value, index) => {
    const next = values[index + 1]
    // The gap has at most as many decimal places as either endpoint, so
    // off-grid thumb values keep their finer precision when checked.
    return roundValue(
      next - value,
      Math.max(getDecimalCount(value), getDecimalCount(next)),
    )
  })
}

export function hasMinStepsBetweenValues(
  values: number[],
  minStepsBetweenValues: number,
  step = 1,
): boolean {
  if (minStepsBetweenValues * step > 0) {
    const minGap = roundValue(
      minStepsBetweenValues * step,
      getDecimalCount(minStepsBetweenValues) + getDecimalCount(step),
    )
    return Math.min(...getStepsBetweenValues(values)) >= minGap
  }
  return true
}

export function linearScale(
  input: readonly [number, number],
  output: readonly [number, number],
): (value: number) => number {
  return (value: number) => {
    if (input[0] === input[1] || output[0] === output[1]) return output[0]
    const ratio = (output[1] - output[0]) / (input[1] - input[0])
    return output[0] + ratio * (value - input[0])
  }
}

export function getSliderOrientationInfo(
  orientation: SliderOrientation,
  dir: SliderDirection,
  inverted: boolean,
): SliderOrientationInfo {
  if (orientation === 'vertical') {
    const fromBottom = !inverted
    return {
      startEdge: fromBottom ? 'bottom' : 'top',
      endEdge: fromBottom ? 'top' : 'bottom',
      direction: fromBottom ? 1 : -1,
      size: 'height',
    }
  }
  // Horizontal RTL starts on the right unless it is inverted, which mirrors
  // both the direction and the inverted flag.
  const fromLeft = dir === 'rtl' ? inverted : !inverted
  return {
    startEdge: fromLeft ? 'left' : 'right',
    endEdge: fromLeft ? 'right' : 'left',
    direction: fromLeft ? 1 : -1,
    size: 'width',
  }
}

export const PAGE_KEYS = ['PageUp', 'PageDown']
export const ARROW_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']

export type SliderSlideDirection =
  'from-left' | 'from-right' | 'from-bottom' | 'from-top'

/**
 * Keys that move toward the minimum for a given visual slide direction.
 */
export const BACK_KEYS: Record<SliderSlideDirection, string[]> = {
  'from-left': ['Home', 'PageDown', 'ArrowDown', 'ArrowLeft'],
  'from-right': ['Home', 'PageDown', 'ArrowDown', 'ArrowRight'],
  'from-bottom': ['Home', 'PageDown', 'ArrowDown', 'ArrowLeft'],
  'from-top': ['Home', 'PageUp', 'ArrowUp', 'ArrowLeft'],
}
