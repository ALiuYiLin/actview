import { createContext, useContext } from 'actview'
import type { ComputedRef } from 'actview'

export interface SwitchContextValue {
  checked: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  toggleCheck: () => void
}

export const SwitchContext = createContext<SwitchContextValue | null>(null)

export function useSwitchContext(name = 'Switch'): SwitchContextValue {
  const context = useContext(SwitchContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside SwitchRoot.`)
  }
  return context
}
