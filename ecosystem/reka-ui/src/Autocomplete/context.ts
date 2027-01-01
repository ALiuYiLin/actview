import { createContext, useContext } from 'actview'
import type { WritableComputedRef } from 'actview'

export interface AutocompleteRootContextValue {
  modelValue: WritableComputedRef<string>
}

export const AutocompleteRootContext =
  createContext<AutocompleteRootContextValue | null>(null)

export function useAutocompleteRootContext(
  name = 'Autocomplete',
): AutocompleteRootContextValue {
  const context = useContext(AutocompleteRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside AutocompleteRoot.`)
  }
  return context
}
