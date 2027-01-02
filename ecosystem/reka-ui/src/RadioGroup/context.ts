import { createContext, useContext } from 'actview'
import type { ComputedRef } from 'actview'

export type RadioOrientation = 'horizontal' | 'vertical'

export interface RadioGroupContextValue {
  modelValue: ComputedRef<any>
  changeValue: (value: any) => void
  disabled: ComputedRef<boolean>
  required: ComputedRef<boolean>
  orientation: ComputedRef<RadioOrientation | undefined>
  loop: ComputedRef<boolean>
  name: string | undefined
}

export interface RadioGroupItemContextValue {
  checked: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
}

export const RadioGroupContext = createContext<RadioGroupContextValue | null>(
  null,
)
export const RadioGroupItemContext =
  createContext<RadioGroupItemContextValue | null>(null)

export function useRadioGroupContext(
  name = 'RadioGroup',
): RadioGroupContextValue {
  const context = useContext(RadioGroupContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside RadioGroupRoot.`)
  }
  return context
}

export function useRadioGroupItemContext(
  name = 'RadioGroup',
): RadioGroupItemContextValue {
  const context = useContext(RadioGroupItemContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside RadioGroupItem.`)
  }
  return context
}
