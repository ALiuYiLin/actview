import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'

export interface CheckboxGroupItemRecord {
  value: () => any
  disabled: () => boolean
  id: () => string | undefined
}

export interface CheckboxGroupContextValue {
  modelValue: ComputedRef<any[]>
  disabled: ComputedRef<boolean>
  required: ComputedRef<boolean>
  rovingFocus: ComputedRef<boolean>
  orientation: ComputedRef<'horizontal' | 'vertical' | undefined>
  dir: ComputedRef<'ltr' | 'rtl'>
  loop: ComputedRef<boolean>
  max: ComputedRef<number | null>
  allValues: ComputedRef<any[] | undefined>
  items: Ref<CheckboxGroupItemRecord[]>
  changeArray: (value: any[]) => void
  registerItem: (item: CheckboxGroupItemRecord) => void
  unregisterItem: (item: CheckboxGroupItemRecord) => void
}

export const CheckboxGroupContext =
  createContext<CheckboxGroupContextValue | null>(null)

export function useCheckboxGroupContext(
  name = 'CheckboxGroup',
): CheckboxGroupContextValue {
  const context = useContext(CheckboxGroupContext)
  if (!context) {
    throw new Error(
      `[reka-ui] ${name} must be used inside CheckboxGroupRoot.`,
    )
  }
  return context
}
