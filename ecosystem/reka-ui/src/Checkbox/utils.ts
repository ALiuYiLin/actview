export type CheckedState = boolean | 'indeterminate'

export function isIndeterminate(checked?: CheckedState | null): checked is 'indeterminate' {
  return checked === 'indeterminate'
}

export function getState(checked: CheckedState): 'checked' | 'unchecked' | 'indeterminate' {
  if (isIndeterminate(checked)) return 'indeterminate'
  return checked ? 'checked' : 'unchecked'
}

/** Structural equality for custom checkbox true/false values. */
export function isEqualValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime()
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => isEqualValue(item, b[index]))
  }
  if (
    a != null &&
    b != null &&
    typeof a === 'object' &&
    typeof b === 'object'
  ) {
    const aRecord = a as Record<string, unknown>
    const bRecord = b as Record<string, unknown>
    const aKeys = Object.keys(aRecord)
    const bKeys = Object.keys(bRecord)
    if (aKeys.length !== bKeys.length) return false
    return aKeys.every(
      (key) =>
        Object.prototype.hasOwnProperty.call(bRecord, key) &&
        isEqualValue(aRecord[key], bRecord[key]),
    )
  }
  return false
}
