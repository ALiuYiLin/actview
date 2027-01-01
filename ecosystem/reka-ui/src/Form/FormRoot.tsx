import {
  computed,
  defineComponent,
  getCurrentInstance,
  nextTick,
  ref,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import type { FieldValidationMode } from '../Field'
import { FormContext } from './context'
import type { FormRegisteredField, FormRootContext } from './context'

export interface FormRootEmits {
  /**
   * Emitted with the native submit event once every field has validated
   * successfully. When any field is invalid, the native submission is
   * prevented and this callback isn't called. Otherwise the form submits
   * natively (e.g. to its `action`) unless you call `event.preventDefault()`.
   */
  onSubmit?: (event: SubmitEvent) => void
  /**
   * Emitted after `onSubmit` with the values of every named field. Supplying
   * it prevents the native submission.
   */
  onFormSubmit?: (values: Record<string, unknown>, event: SubmitEvent) => void
}

export interface FormRootProps extends PrimitiveProps, FormRootEmits {
  /**
   * A map of field `name` to server-side error message(s). Displayed by the
   * matching `FieldRoot`'s `FieldError` until the user edits that field, or a
   * new value for that key is provided.
   */
  errors?: Record<string, string | string[]>
  /**
   * When fields validate. The `validationMode` of a `FieldRoot` takes precedence over this.
   * - `onSubmit`: when the form is submitted, then on every change after that.
   * - `onBlur`: when a control loses focus.
   * - `onChange`: on every change to a control's value.
   * @defaultValue "onSubmit"
   */
  validationMode?: FieldValidationMode
  /** Called with the native reset event after every field has been reset. */
  onReset?: (event: Event) => void
  children?: VNodeChildren
}

export const FormRoot = defineComponent(function FormRoot(
  props: FormRootProps,
) {
  const instance = getCurrentInstance()

  function validate(fieldName?: string) {
    const targets = fieldName
      ? Array.from(fields).filter(
          (field) => field.name.value === fieldName,
        )
      : Array.from(fields)
    // Validate every field (no short-circuit), so each one shows its errors.
    return targets.map((field) => field.validate()).every(Boolean)
  }

  // ActView refs resolve to the component instance (there is no `expose`
  // boundary); attach `validate` so a parent can still call it through a ref.
  if (instance) {
    ;(
      instance as unknown as { validate?: (fieldName?: string) => boolean }
    ).validate = validate
  }

  const serverErrors = computed(() => props.errors ?? {})
  const validationMode = computed<FieldValidationMode>(
    () => props.validationMode ?? 'onSubmit',
  )
  const submitCount = ref(0)

  const fields = new Set<FormRegisteredField>()

  function registerField(field: FormRegisteredField) {
    fields.add(field)
    return () => {
      fields.delete(field)
    }
  }

  function getValues() {
    const values: Record<string, unknown> = {}
    fields.forEach((field) => {
      if (field.name.value) values[field.name.value] = field.getValue()
    })
    return values
  }

  /**
   * Focuses the control of the first invalid field in document order, since
   * registration order can diverge from it (fields mounted later, reordered
   * lists). Returns whether any field is invalid.
   */
  function focusFirstInvalid() {
    let hasInvalid = false
    let first: HTMLElement | undefined
    fields.forEach((field) => {
      if (!field.invalid.value) return
      hasInvalid = true
      const element = field.getControlElement()
      if (
        element &&
        (!first ||
          first.compareDocumentPosition(element) &
            Node.DOCUMENT_POSITION_PRECEDING)
      ) {
        first = element
      }
    })

    if (first) {
      first.focus()
      if (first instanceof HTMLInputElement) first.select()
    }
    return hasInvalid
  }

  // Set on a valid submit, so server `errors` arriving in response focus the
  // first field they invalidate.
  let awaitingServerErrors = false

  watch(serverErrors, async () => {
    if (!awaitingServerErrors) return
    awaitingServerErrors = false
    await nextTick()
    focusFirstInvalid()
  })

  function handleSubmit(event: Event) {
    submitCount.value++

    // Async `validate` functions can't hold up the native submit event, so
    // only synchronous results (native constraints, sync `validate`, server
    // errors, `invalid`) gate it — matching Base UI.
    validate()
    if (focusFirstInvalid()) {
      event.preventDefault()
      return
    }

    awaitingServerErrors = true
    const submitEvent = event as SubmitEvent
    props.onSubmit?.(submitEvent)

    if (props.onFormSubmit) {
      event.preventDefault()
      props.onFormSubmit(getValues(), submitEvent)
    }
  }

  function handleReset(event: Event) {
    fields.forEach((field) => field.resetField())
    props.onReset?.(event)
  }

  const context: FormRootContext = {
    serverErrors,
    validationMode,
    submitCount,
    getValues,
    registerField,
  }

  return () => {
    const {
      as = 'form',
      asChild = false,
      errors: _errors,
      validationMode: _validationMode,
      onSubmit: _onSubmit,
      onFormSubmit: _onFormSubmit,
      onReset: _onReset,
      children,
      ...rest
    } = props
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        novalidate={true}
        onSubmit={handleSubmit}
        onReset={handleReset}
      >
        {children}
      </Primitive>
    )
    return createElement(FormContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'FormRoot')
