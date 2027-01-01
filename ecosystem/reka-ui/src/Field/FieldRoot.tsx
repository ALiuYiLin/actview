import {
  computed,
  defineComponent,
  getCurrentInstance,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
  useId,
  watch,
} from 'actview'
import type { ComputedRef } from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { isEqualValue } from '../internal/equality'
import { injectFormRootContext } from '../Form'
import { FieldContext } from './context'
import type {
  FieldControlDetail,
  FieldControlRegistration,
  FieldDataAttributes,
  FieldRootContext,
} from './context'
import {
  createValidityState,
  isFilledValue,
  useFieldValidation,
} from './useFieldValidation'
import type {
  FieldValidateFn,
  FieldValidationMode,
  FieldValidityState,
} from './useFieldValidation'

/** Scope data passed to `FieldRoot`'s function children. */
export interface FieldRootScope {
  /** Whether the field is currently invalid. */
  invalid: boolean
  /** All current error messages. */
  errors: string[]
}

export interface FieldRootProps extends PrimitiveProps {
  /**
   * The name of the field. Submitted with its owning form as part of a
   * name/value pair, and used to match server `errors` on a `FormRoot`.
   * Takes precedence over the `name` of the control.
   */
  name?: string
  /** When `true`, prevents the user from interacting with the field's control. Takes precedence over the `disabled` of the control. */
  disabled?: boolean
  /** When `true`, indicates that the user must set the value before the owning form can be submitted. */
  required?: boolean
  /**
   * When `true`, marks the field invalid regardless of its own validation.
   * Useful when the field state is controlled by an external library.
   */
  invalid?: boolean
  /**
   * Whether the field's value has changed from its initial value.
   * Useful when the field state is controlled by an external library.
   */
  dirty?: boolean
  /**
   * Whether the field has been touched (its control blurred).
   * Useful when the field state is controlled by an external library.
   */
  touched?: boolean
  /**
   * Custom validation function. Return an error message (or array of
   * messages) when invalid, or `null`/`undefined` when valid. Receives the
   * control's value and the values of every named field in the owning form.
   *
   * Can be async, but an async `validate` does not prevent form submission
   * when `validationMode` is `onSubmit`.
   */
  validate?: FieldValidateFn
  /**
   * When the field (re-)runs validation. Takes precedence over the
   * `validationMode` of an ancestor `FormRoot`.
   * - `onSubmit`: when the form is submitted, then on every change after that.
   * - `onBlur`: when the control loses focus.
   * - `onChange`: on every change to the control's value.
   * @defaultValue "onSubmit"
   */
  validationMode?: FieldValidationMode
  /** How long to wait (in ms) between `validate` calls when validating on change. */
  validationDebounceTime?: number
  children?: VNodeChildren | ((scope: FieldRootScope) => any)
}

export type FieldRootEmits = {}

export const FieldRoot = defineComponent(function FieldRoot(
  props: FieldRootProps,
) {
  const fieldId = ref(`reka-field-${useId()}`)
  const labelIdBase = `reka-field-label-${useId()}`

  const name = computed(() => props.name)
  const disabled = computed(() => props.disabled === true)
  const required = computed(() => props.required === true)

  const touchedState = ref(false)
  const dirtyState = ref(false)
  const filled = ref(false)
  const focused = ref(false)
  const touched = computed(() => props.touched ?? touchedState.value)
  const dirty = computed(() => props.dirty ?? dirtyState.value)

  // Set once the value has been changed (or validation forced); until then a
  // `valueMissing`-only failure is suppressed.
  const markedDirty = ref(false)
  watch(
    () => props.dirty,
    (value) => {
      if (value !== undefined) markedDirty.value = value
    },
    { immediate: true },
  )

  // --- Optional participation in a `FormRoot` ancestor ---
  const formContext = injectFormRootContext(null)

  const validationMode = computed<FieldValidationMode>(
    () => props.validationMode ?? formContext?.validationMode.value ?? 'onSubmit',
  )

  function shouldValidateOnChange() {
    return (
      validationMode.value === 'onChange' ||
      (validationMode.value === 'onSubmit' &&
        (formContext?.submitCount.value ?? 0) > 0)
    )
  }

  const control = shallowRef<FieldControlRegistration>()
  const controlDisabled = computed(
    () => disabled.value || Boolean(control.value?.disabled?.()),
  )
  const initialValue = ref<unknown>(null)
  let initialValueCaptured = false

  const {
    validity: validationValidity,
    errors: validationErrors,
    value,
    commit,
    change,
    cancelPending,
    reset: resetValidation,
  } = useFieldValidation({
    validate: computed(() => props.validate),
    validationMode,
    validationDebounceTime: computed(() => props.validationDebounceTime),
    getFormValues: () => formContext?.getValues() ?? {},
    shouldValidateOnChange,
    markedDirty,
  })

  // A pending validation belongs to the enabled control that started it.
  watch(
    [control, controlDisabled],
    (value, oldValue) => {
      const current = value[0]
      const isDisabled = value[1]
      const previous = oldValue?.[0]
      if (current !== previous || isDisabled) cancelPending()
    },
    { flush: 'sync' },
  )

  const clearedServerError = ref(false)
  const serverError = computed(() => {
    if (!formContext || !name.value) return undefined
    return formContext.serverErrors.value[name.value]
  })

  // A new/changed server error (e.g. after a fresh submit) should show again
  // even if a previous instance of it was dismissed by editing the field.
  watch(
    [serverError, () => formContext?.serverErrors.value],
    () => {
      clearedServerError.value = false
    },
  )

  const serverErrors = computed<string[]>(() => {
    if (clearedServerError.value || !serverError.value) return []
    return (
      Array.isArray(serverError.value)
        ? serverError.value
        : [serverError.value]
    ).filter(Boolean)
  })

  const errors = computed(() => [...validationErrors.value, ...serverErrors.value])

  // App-controlled invalidity (the `invalid` prop and server errors) applies
  // even while disabled. Computed validity (native constraints and `validate`)
  // doesn't, matching how `:disabled` controls are barred from constraint
  // validation.
  const externalInvalid = computed(
    () => props.invalid === true || serverErrors.value.length > 0,
  )
  const valid = computed<boolean | null>(() => {
    if (externalInvalid.value) return false
    return controlDisabled.value ? null : validationValidity.value.valid
  })
  const invalid = computed(() => valid.value === false)
  const validity = computed<FieldValidityState>(() => ({
    ...validationValidity.value,
    valid: valid.value,
  }))

  const dataAttributes = computed<FieldDataAttributes>(() => ({
    'data-disabled': disabled.value ? '' : undefined,
    'data-valid': valid.value === true ? '' : undefined,
    'data-invalid': valid.value === false ? '' : undefined,
    'data-dirty': dirty.value ? '' : undefined,
    'data-touched': touched.value ? '' : undefined,
    'data-filled': filled.value ? '' : undefined,
    'data-focused': focused.value ? '' : undefined,
  }))

  // --- Description / error id accumulation (deterministic: registration order) ---
  const describedByIds = ref<string[]>([])
  const describedBy = computed(() =>
    describedByIds.value.length ? describedByIds.value.join(' ') : undefined,
  )

  function registerDescription(id: string) {
    describedByIds.value.push(id)
    return () => {
      const index = describedByIds.value.indexOf(id)
      if (index !== -1) describedByIds.value.splice(index, 1)
    }
  }

  const labelMounted = ref(false)
  const labelIdSource = shallowRef<(() => string | undefined) | undefined>(
    undefined,
  )
  const labelId: ComputedRef<string | undefined> = computed(() =>
    labelMounted.value
      ? labelIdSource.value?.() || labelIdBase
      : undefined,
  )

  function registerLabel(getId?: () => string | undefined) {
    labelMounted.value = true
    labelIdSource.value = getId
    return () => {
      labelMounted.value = false
      labelIdSource.value = undefined
    }
  }

  function setDirty(next: boolean) {
    // A controlled `dirty` prop owns the state.
    if (props.dirty !== undefined) return
    if (next) markedDirty.value = true
    dirtyState.value = next
  }

  function setTouched(next: boolean) {
    if (props.touched !== undefined) return
    touchedState.value = next
  }

  function reportControlState(state: {
    focused?: boolean
    filled?: boolean
    dirty?: boolean
    touched?: boolean
  }) {
    if (state.focused !== undefined) focused.value = state.focused
    if (state.filled !== undefined) filled.value = state.filled
    if (state.dirty !== undefined) setDirty(state.dirty)
    if (state.touched !== undefined) setTouched(state.touched)
  }

  function isFilled(value: unknown) {
    return (control.value?.isFilled ?? isFilledValue)(value)
  }

  // The value last reported through `FieldControlDetail`, for a field whose
  // control can't be read through a registration (e.g. a custom control that
  // only reports values).
  const lastReportedValue = ref<unknown>(undefined)

  function resolveValue(detail?: FieldControlDetail) {
    if (detail) return detail.value
    return control.value ? control.value.getValue() : lastReportedValue.value
  }

  function getValiditySource() {
    const current = control.value
    if (!current) return {}
    if (current.validityElement) {
      return { element: current.validityElement() ?? undefined }
    }
    return {
      getValidity: (value: unknown) =>
        createValidityState({
          valueMissing:
            !current.readonly?.() &&
            (required.value || Boolean(current.required?.())) &&
            !isFilled(value),
        }),
    }
  }

  function handleControlFocus() {
    focused.value = true
  }

  // Validation timing is governed by `validationMode`; plain state bookkeeping
  // (touched/dirty/filled/focused) is not, and always reflects every interaction.
  function handleControlBlur(detail?: FieldControlDetail) {
    if (detail) lastReportedValue.value = detail.value
    const current = resolveValue(detail)

    focused.value = false
    setTouched(true)
    filled.value = isFilled(current)

    if (validationMode.value === 'onBlur' && !controlDisabled.value) {
      commit(current, getValiditySource())
    }
  }

  function handleControlInput(detail?: FieldControlDetail) {
    if (detail) lastReportedValue.value = detail.value
    const current = resolveValue(detail)

    // Dirty means "differs from the initial value", so reverting a change clears it.
    setDirty(!isEqualValue(current ?? '', initialValue.value ?? ''))
    filled.value = isFilled(current)

    // Editing the field dismisses a previously shown server error for it.
    clearedServerError.value = true

    if (!controlDisabled.value) change(current, getValiditySource())
  }

  function registerControl(registration: FieldControlRegistration) {
    control.value = registration
    const current = registration.getValue()
    // The baseline belongs to the field, not to a control instance: a control
    // that remounts must not turn its current value into the initial one.
    if (!initialValueCaptured) {
      initialValueCaptured = true
      // Copied, as a parent can keep its array and edit it in place: the baseline
      // would then change along with the value it is compared to.
      initialValue.value = Array.isArray(current) ? [...current] : current
    }
    // A control mounted with a value (e.g. `<input value="…">`) is filled from the start.
    filled.value = isFilled(current)
    return () => {
      if (control.value === registration) control.value = undefined
    }
  }

  // A function rather than a computed: a control's own `id` can be a
  // non-reactive attribute, so it's read fresh on every render.
  function getControlId() {
    return control.value?.id?.() ?? fieldId.value
  }

  function getControlElement() {
    return control.value?.element() ?? undefined
  }

  function focusControl() {
    getControlElement()?.focus()
  }

  function validate(): boolean {
    // Disabled controls are barred from constraint validation; skip `validate` too.
    if (!controlDisabled.value) {
      // Forced validation reports `valueMissing` even on an untouched field.
      markedDirty.value = true
      commit(resolveValue(), getValiditySource())
    }
    return valid.value !== false
  }

  // ActView refs resolve to the component instance (there is no `expose`
  // boundary); attach `validate` so a parent can still call it through a ref.
  const instance = getCurrentInstance()
  if (instance) {
    ;(instance as unknown as { validate?: () => boolean }).validate = validate
  }

  function resetField() {
    touchedState.value = false
    dirtyState.value = false
    markedDirty.value = props.dirty ?? false
    filled.value = false
    focused.value = false
    clearedServerError.value = true
    lastReportedValue.value = undefined
    resetValidation()
    // A native reset restores default values after the `reset` event.
    setTimeout(() => {
      if (control.value) filled.value = isFilled(control.value.getValue())
    })
  }

  let unregisterFromForm: (() => void) | undefined
  onMounted(() => {
    unregisterFromForm = formContext?.registerField({
      name,
      validate,
      invalid,
      getValue: () => resolveValue(),
      getControlElement,
      resetField,
    })
  })
  onBeforeUnmount(() => unregisterFromForm?.())

  const context: FieldRootContext = {
    fieldId,
    getControlId,
    getControlElement,
    labelId,
    generatedLabelId: labelIdBase,
    name,
    disabled,
    required,
    valid,
    invalid,
    validity,
    errors,
    validationErrors,
    serverErrors,
    value,
    initialValue,
    touched,
    dirty,
    filled,
    focused,
    dataAttributes,
    describedBy,
    registerDescription,
    registerLabel,
    registerControl,
    focusControl,
    reportControlState,
    handleControlFocus,
    handleControlBlur,
    handleControlInput,
    validate,
    resetField,
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      name: _name,
      disabled: _disabled,
      required: _required,
      invalid: _invalid,
      dirty: _dirty,
      touched: _touched,
      validate: _validate,
      validationMode: _validationMode,
      validationDebounceTime: _validationDebounceTime,
      children,
      ...rest
    } = props
    const rendered =
      typeof children === 'function'
        ? children({ invalid: invalid.value, errors: errors.value })
        : children
    const root = (
      <Primitive
        {...rest}
        {...dataAttributes.value}
        as={as}
        asChild={asChild}
      >
        {rendered}
      </Primitive>
    )
    return createElement(FieldContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'FieldRoot')
