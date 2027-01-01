import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'

export type PinInputType = 'text' | 'number'

// Using this type to avoid mixed arrays (string | number)[].
// The value type can be (number | undefined)[] only when the type is explicitly set to 'number'.
// Cleared inputs leave gaps, so numeric values may be `undefined`.
export type PinInputValue<Type extends PinInputType> = [Type] extends ['number']
  ? (number | undefined)[]
  : string[]

// The provided value is typed loosely because the `type` prop is dynamic.
export type PinInputContextValue<Type extends PinInputType = 'text'> =
  Type extends 'number'
    ? Type extends 'string'
      ? string[] | (number | undefined)[]
      : (number | undefined)[]
    : string[]

export interface PinInputRootContext<Value = any> {
  modelValue: Ref<Value>
  currentModelValue: ComputedRef<Value>
  mask: Ref<boolean>
  otp: Ref<boolean>
  placeholder: Ref<string>
  type: Ref<PinInputType>
  dir: Ref<'ltr' | 'rtl'>
  disabled: Ref<boolean>
  isCompleted: ComputedRef<boolean>
  inputElements: Ref<Set<HTMLInputElement>>
  getModelIndex: (el: HTMLInputElement, position: number) => number
  onInputElementChange: (el: HTMLInputElement, index?: number) => void
  isNumericMode: ComputedRef<boolean>
}

export const PinInputContext = createContext<PinInputRootContext | null>(null)

export function injectPinInputRootContext(
  name = 'PinInput',
): PinInputRootContext {
  const context = useContext(PinInputContext)
  if (!context) {
    throw new Error(
      `[reka-ui] ${name} must be used inside PinInputRoot.`,
    )
  }
  return context
}
