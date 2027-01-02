import { containsValue, isEqualValue } from '../internal/equality'

export { isEqualValue }

export type CheckedState = boolean | 'indeterminate'

export function isIndeterminate(
  checked?: CheckedState | null,
): checked is 'indeterminate' {
  return checked === 'indeterminate'
}

export function getState(
  checked: CheckedState,
): 'checked' | 'unchecked' | 'indeterminate' {
  if (isIndeterminate(checked)) return 'indeterminate'
  return checked ? 'checked' : 'unchecked'
}

export function getParentState(
  allValues: readonly any[],
  selected: readonly any[],
): CheckedState {
  let checkedCount = 0
  for (const value of allValues) {
    if (containsValue(selected, value)) checkedCount++
  }
  if (checkedCount === 0) return false
  return checkedCount === allValues.length ? true : 'indeterminate'
}

export function getParentToggleValue(
  allValues: readonly any[],
  selected: readonly any[],
  isDisabled: (value: any) => boolean,
  max?: number | null,
): any[] {
  const toggleable = allValues.filter((value) => !isDisabled(value))
  const unchecked = selected.filter(
    (value) => !containsValue(toggleable, value),
  )
  if (getParentState(allValues, selected) !== true) {
    const checked = [...selected]
    for (const value of toggleable) {
      if (max != null && checked.length >= max) break
      if (!containsValue(checked, value)) checked.push(value)
    }
    if (checked.length !== selected.length) return checked
  }
  return unchecked
}
