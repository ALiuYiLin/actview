import { isEqualValue } from '../internal/equality'

export type ListboxComparator = string | ((a: any, b: any) => boolean)

export function compareListboxValue(
  value: any,
  current: any,
  by?: ListboxComparator,
): boolean {
  if (value === undefined || current === undefined) return false
  if (typeof by === 'function') return by(value, current)
  if (typeof by === 'string') {
    return (value as any)?.[by] === (current as any)?.[by]
  }
  return isEqualValue(value, current)
}

export function valueComparator<T>(
  value: T | T[] | undefined,
  currentValue: T,
  by?: ListboxComparator,
): boolean {
  if (value === undefined) return false
  if (Array.isArray(value)) {
    return value.some((entry) => compareListboxValue(entry, currentValue, by))
  }
  return compareListboxValue(value, currentValue, by)
}

/**
 * Values between `from` and `to`, inclusive, following the collection order.
 * Used for shift-range selection in `replace` multi-select mode.
 */
export function findValuesBetween<T>(
  values: T[],
  from: T,
  to: T,
  by?: ListboxComparator,
): T[] {
  const fromIndex = values.findIndex((value) =>
    compareListboxValue(value, from, by),
  )
  const toIndex = values.findIndex((value) =>
    compareListboxValue(value, to, by),
  )
  if (fromIndex === -1 || toIndex === -1) return []
  const start = Math.min(fromIndex, toIndex)
  const end = Math.max(fromIndex, toIndex)
  return values.slice(start, end + 1)
}
