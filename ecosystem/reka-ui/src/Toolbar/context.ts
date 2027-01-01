import { createContext, useContext } from 'actview'
import type { ComputedRef } from 'actview'

export interface ToolbarContextValue {
  orientation: ComputedRef<'horizontal' | 'vertical'>
  dir: ComputedRef<'ltr' | 'rtl'>
}

export const ToolbarContext = createContext<ToolbarContextValue | null>(null)

export function useToolbarContext(name = 'Toolbar'): ToolbarContextValue {
  const context = useContext(ToolbarContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside ToolbarRoot.`)
  }
  return context
}
