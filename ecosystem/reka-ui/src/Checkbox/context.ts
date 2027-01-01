import { createContext, useContext } from 'actview'
import type { ComputedRef } from 'actview'
import type { CheckedState } from './utils'

export interface CheckboxContextValue {
  state: ComputedRef<CheckedState>
  disabled: ComputedRef<boolean>
}

export const CheckboxContext = createContext<CheckboxContextValue | null>(null)

export function useCheckboxContext(name = 'Checkbox'): CheckboxContextValue {
  const context = useContext(CheckboxContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside CheckboxRoot.`)
  }
  return context
}
