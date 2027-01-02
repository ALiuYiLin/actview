import { createContext, useContext } from 'actview'
import type { ComputedRef } from 'actview'

export interface ToggleGroupContextValue {
  modelValue: ComputedRef<any>
  isSingle: ComputedRef<boolean>
  changeValue: (value: any) => void
  disabled: ComputedRef<boolean>
  rovingFocus: ComputedRef<boolean>
  orientation: ComputedRef<'horizontal' | 'vertical' | undefined>
  dir: ComputedRef<'ltr' | 'rtl'>
  loop: ComputedRef<boolean>
}

export const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(
  null,
)

export function useToggleGroupContext(
  name = 'ToggleGroup',
): ToggleGroupContextValue {
  const context = useContext(ToggleGroupContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside ToggleGroupRoot.`)
  }
  return context
}
