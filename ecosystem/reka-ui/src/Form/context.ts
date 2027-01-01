import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'
import type { FieldValidationMode } from '../Field'

export interface FormRegisteredField {
  name: Ref<string | undefined>
  /** Runs the field's validation now. Returns whether it's valid. */
  validate: () => boolean
  invalid: ComputedRef<boolean>
  getValue: () => unknown
  getControlElement: () => HTMLElement | undefined
  resetField: () => void
}

export interface FormRootContext {
  serverErrors: ComputedRef<Record<string, string | string[]>>
  validationMode: ComputedRef<FieldValidationMode>
  /** How many times the form has been submitted. */
  submitCount: Ref<number>
  /** The values of every named field. */
  getValues: () => Record<string, unknown>
  registerField: (field: FormRegisteredField) => () => void
}

export const FormContext = createContext<FormRootContext | null>(null)

export function injectFormRootContext(): FormRootContext
export function injectFormRootContext(
  fallback: null,
): FormRootContext | null
export function injectFormRootContext(
  fallback?: null,
): FormRootContext | null {
  const context = useContext(FormContext)
  if (context) return context
  if (fallback === null) return null
  throw new Error('[reka-ui] Form parts must be used inside FormRoot.')
}
