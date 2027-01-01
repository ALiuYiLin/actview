import { createContext, useContext } from 'actview'
import type { ComputedRef } from 'actview'

export type ProgressState = 'indeterminate' | 'loading' | 'complete'

export interface ProgressContextValue {
  modelValue: ComputedRef<number | null | undefined>
  max: ComputedRef<number>
  progressState: ComputedRef<ProgressState>
}

export const ProgressContext = createContext<ProgressContextValue | null>(null)

export function useProgressContext(name = 'Progress'): ProgressContextValue {
  const context = useContext(ProgressContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside ProgressRoot.`)
  }
  return context
}
