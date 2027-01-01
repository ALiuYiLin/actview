import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'
import type { FieldValidityState } from './useFieldValidation'

/**
 * Optional override passed to `handleControlBlur`/`handleControlInput`, for a
 * control that knows its new value before it's readable through the
 * registered `getValue` (e.g. a controlled component whose prop updates on
 * the next render).
 */
export interface FieldControlDetail {
  value: unknown
}

/**
 * How a control participates in its `FieldRoot`. Registered with
 * `registerControl` by `FieldControl` and by participating Reka components.
 */
export interface FieldControlRegistration {
  /** The control's id, which `FieldLabel` points `for` at. Defaults to the field's generated id. */
  id?: () => string | undefined
  /** The element focused when this is the first invalid field on submit, or its label is clicked. */
  element: () => HTMLElement | null | undefined
  /** The control's current value, passed to `validate` and collected by `FormRoot`. */
  getValue: () => unknown
  /**
   * A native form element whose `ValidityState` drives constraint validation,
   * and which receives custom errors through `setCustomValidity`. Omit for
   * non-native controls: their `valueMissing` is derived from `required` and
   * `isFilled` instead.
   */
  validityElement?: () =>
    | HTMLInputElement
    | HTMLTextAreaElement
    | HTMLSelectElement
    | null
    | undefined
  /** Whether the control itself is disabled and barred from constraint validation. */
  disabled?: () => boolean
  /** Whether a non-native control is read-only and exempt from the required constraint. */
  readonly?: () => boolean
  /** Whether the control itself is marked required. Only used without a `validityElement`. */
  required?: () => boolean
  /** Whether a value counts as filled. Defaults to anything but `null`/`undefined`/`''`/`[]`. */
  isFilled?: (value: unknown) => boolean
}

export type FieldDataAttributes = Record<
  `data-${'disabled' | 'valid' | 'invalid' | 'dirty' | 'touched' | 'filled' | 'focused'}`,
  '' | undefined
>

export interface FieldRootContext {
  /** Generated id a control uses unless it has its own. */
  fieldId: Ref<string>
  /** The registered control's id (its own, or `fieldId`), for `FieldLabel`'s `for`. */
  getControlId: () => string
  /** The element owned by the currently registered control. */
  getControlElement: () => HTMLElement | undefined
  /** Id of the mounted `FieldLabel`, if any. */
  labelId: ComputedRef<string | undefined>
  /** @internal The id a `FieldLabel` renders without a consumer `id`. */
  generatedLabelId: string
  name: Ref<string | undefined>
  disabled: Ref<boolean>
  required: Ref<boolean>
  /** `null` until the field has a validity to report, then whether it's valid. */
  valid: ComputedRef<boolean | null>
  /** Shorthand for `valid === false`. */
  invalid: ComputedRef<boolean>
  /** The field's validity, including external invalidity (`invalid` prop, server errors). */
  validity: ComputedRef<FieldValidityState>
  /** All current error messages: validation errors, then server errors. */
  errors: ComputedRef<string[]>
  /** Native or custom `validate` messages, while the field is invalid. */
  validationErrors: Ref<string[]>
  /** Server errors from an ancestor `FormRoot`, until the user edits the field. */
  serverErrors: ComputedRef<string[]>
  /** The value validity was last computed for. */
  value: Ref<unknown>
  /** The control's value when it registered. */
  initialValue: Ref<unknown>
  touched: ComputedRef<boolean>
  dirty: ComputedRef<boolean>
  filled: Ref<boolean>
  focused: Ref<boolean>
  /** The field's state as data attributes, for every part to render. */
  dataAttributes: ComputedRef<FieldDataAttributes>
  /** Accumulated `aria-describedby` value from registered `FieldDescription`/`FieldError` parts. */
  describedBy: Ref<string | undefined>
  /** Registers a description/error part's id. Returns an unregister function. */
  registerDescription: (id: string) => () => void
  /** Registers the `FieldLabel`. Returns an unregister function. */
  registerLabel: (getId?: () => string | undefined) => () => void
  /** Registers the field's control. Returns an unregister function. */
  registerControl: (control: FieldControlRegistration) => () => void
  /** Moves focus to the registered control. */
  focusControl: () => void
  reportControlState: (state: {
    focused?: boolean
    filled?: boolean
    dirty?: boolean
    touched?: boolean
  }) => void
  /** Called by the control on focus. */
  handleControlFocus: () => void
  /** Called by the control on blur. */
  handleControlBlur: (detail?: FieldControlDetail) => void
  /** Called by the control on a value change. */
  handleControlInput: (detail?: FieldControlDetail) => void
  /** Runs validation immediately regardless of `validationMode`. Returns whether the field is valid. */
  validate: () => boolean
  /** Clears touched/dirty/filled/errors/validity — used on native `<form>` reset. */
  resetField: () => void
}

export const FieldContext = createContext<FieldRootContext | null>(null)

export function injectFieldRootContext(): FieldRootContext
export function injectFieldRootContext(
  fallback: null,
): FieldRootContext | null
export function injectFieldRootContext(
  fallback?: null,
): FieldRootContext | null {
  const context = useContext(FieldContext)
  if (context) return context
  if (fallback === null) return null
  throw new Error(
    '[reka-ui] Field parts must be used inside FieldRoot.',
  )
}
