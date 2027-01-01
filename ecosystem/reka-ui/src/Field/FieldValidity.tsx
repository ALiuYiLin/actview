import { defineComponent } from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import type { FieldValidityState } from './useFieldValidation'
import { injectFieldRootContext } from './context'

export interface FieldValidityScope {
  /** The field's validity. `valid` is `null` until the field has a validity to report. */
  validity: FieldValidityState
  /** All current error messages. */
  errors: string[]
  /** The first error message, or an empty string. */
  error: string
  /** The value validity was last computed for. */
  value: unknown
  /** The control's initial value. */
  initialValue: unknown
}

export interface FieldValidityProps {
  children?: VNodeChildren | ((scope: FieldValidityScope) => any)
}

const FieldValidity = defineComponent(function FieldValidity(
  props: FieldValidityProps,
) {
  const fieldContext = injectFieldRootContext()

  return () => {
    const scope: FieldValidityScope = {
      validity: fieldContext.validity.value,
      errors: fieldContext.errors.value,
      error: fieldContext.errors.value[0] ?? '',
      value: fieldContext.value.value,
      initialValue: fieldContext.initialValue.value,
    }
    return typeof props.children === 'function'
      ? props.children(scope)
      : (props.children ?? null)
  }
}, 'FieldValidity')

export { FieldValidity }
