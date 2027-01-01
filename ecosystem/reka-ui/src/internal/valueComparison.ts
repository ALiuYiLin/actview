import { isEqualValue } from './equality'

export type ValueComparator = string | ((a: any, b: any) => boolean)

/**
 * Compare a model value with a candidate item value. A string is compared
 * directly, a string comparator reads that field on both objects, and a
 * function comparator has full control. Everything else falls back to deep
 * structural equality (rejecting `undefined` on either side).
 */
export function compareValues(
  value: any,
  current: any,
  comparator?: ValueComparator,
): boolean {
  if (value === undefined || current === undefined) return false
  if (typeof value === 'string') return value === current
  if (typeof comparator === 'function') return comparator(value, current)
  if (typeof comparator === 'string') {
    return (value as any)?.[comparator] === (current as any)?.[comparator]
  }
  return isEqualValue(value, current)
}

export function valueComparator(
  value: any,
  current: any,
  comparator?: ValueComparator,
): boolean {
  if (value === undefined) return false
  if (Array.isArray(value)) {
    return value.some((entry) => compareValues(entry, current, comparator))
  }
  return compareValues(value, current, comparator)
}

export function shouldShowPlaceholder(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === '' ||
    (Array.isArray(value) && value.length === 0)
  )
}
