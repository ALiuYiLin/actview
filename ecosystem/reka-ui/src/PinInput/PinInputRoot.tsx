import {
  computed,
  defineComponent,
  ref,
  shallowRef,
  watch,
  watchEffect,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { VisuallyHidden } from '../VisuallyHidden'
import { PinInputContext } from './context'
import type {
  PinInputRootContext,
  PinInputType,
  PinInputValue,
} from './context'

export type PinInputRootEmits<Type extends PinInputType = 'text'> = {
  /** Called with the new value whenever any input changes. */
  onUpdateModelValue?: (value: PinInputValue<Type>) => void
  /** Called with the mounted values once every mounted input is filled. */
  onComplete?: (value: PinInputValue<Type>) => void
}

export interface PinInputRootProps<Type extends PinInputType = 'text'>
  extends PrimitiveProps, PinInputRootEmits<Type> {
  /** The controlled value of the pin input. */
  modelValue?: PinInputValue<Type> | null
  /** The default value of the pin inputs when it is initially rendered. Use when you do not need to control its value. */
  defaultValue?: PinInputValue<Type>
  /** The placeholder character to use for empty pin-inputs. */
  placeholder?: string
  /** When `true`, pin inputs will be treated as password. */
  mask?: boolean
  /** When `true`, mobile devices will autodetect the OTP from messages or clipboard, and enable the autocomplete field. */
  otp?: boolean
  /** When `true` and `required`, every mounted PIN input must be filled before the form can be submitted. Defaults to `false`. */
  requireComplete?: boolean
  /** Input type for the inputs. */
  type?: Type
  /** The reading direction of the pin input when applicable. */
  dir?: 'ltr' | 'rtl'
  /** When `true`, prevents the user from interacting with the pin input. */
  disabled?: boolean
  /** Id of the hidden form input that carries the concatenated value. */
  id?: string
  /** The name of the field. Submitted with its owning form as part of a name/value pair. */
  name?: string
  /** When `true`, indicates that the user must set the value before the owning form can be submitted. */
  required?: boolean
  children?:
    | VNodeChildren
    | ((scope: { modelValue: PinInputValue<Type> }) => any)
}

const DOCUMENT_POSITION_FOLLOWING = 4

export const PinInputRoot = defineComponent(function PinInputRoot<
  Type extends PinInputType = 'text',
>(
  props: PinInputRootProps<Type>,
) {
  // `useControllableState` checks `undefined` for the controlled prop; a `null`
  // modelValue is a controlled empty value here.
  const modelValue = useControllableState<any>({
    value: () =>
      props.modelValue === undefined ? undefined : (props.modelValue ?? []),
    defaultValue: props.defaultValue ?? [],
    onChange: (value) => props.onUpdateModelValue?.(value),
  })

  const mask = computed(() => props.mask === true)
  const otp = computed(() => props.otp === true)
  const placeholder = computed(() => props.placeholder ?? '')
  const type = computed<PinInputType>(() =>
    props.type === 'number' ? 'number' : 'text',
  )
  const dir = computed<'ltr' | 'rtl'>(() =>
    props.dir === 'rtl' ? 'rtl' : 'ltr',
  )
  const disabled = computed(() => props.disabled === true)
  const isNumericMode = computed(() => props.type === 'number')

  const currentModelValue = computed<any[]>(() =>
    Array.isArray(modelValue.value) ? [...modelValue.value] : [],
  )

  const inputElements = shallowRef<Set<HTMLInputElement>>(new Set())
  const modelIndexByInput = new WeakMap<HTMLInputElement, number>()
  function getModelIndex(el: HTMLInputElement, position: number) {
    return modelIndexByInput.get(el) ?? position
  }

  function onInputElementChange(el: HTMLInputElement, index?: number) {
    if (index !== undefined) modelIndexByInput.set(el, index)
    // A conditional slot may mount between two inputs that are already registered.
    const elements = [...inputElements.value, el]
    elements.sort((a, b) =>
      a.compareDocumentPosition(b) & DOCUMENT_POSITION_FOLLOWING ? -1 : 1,
    )
    inputElements.value = new Set(elements)
  }

  const mountedValues = computed<any[]>(() => {
    const indices = new Set(
      Array.from(inputElements.value, (el, position) =>
        getModelIndex(el, position),
      ),
    )
    return currentModelValue.value.filter((_, index) => indices.has(index))
  })

  const isCompleted = computed(() => {
    return (
      mountedValues.value.length > 0 &&
      mountedValues.value.length === inputElements.value.size &&
      mountedValues.value.every(
        (value) => !!value || (isNumericMode.value && value === 0),
      )
    )
  })

  const hiddenInput = ref<HTMLInputElement | null>(null)
  watchEffect((onCleanup) => {
    const input = hiddenInput.value
    if (input && props.required && props.requireComplete && !isCompleted.value) {
      input.setCustomValidity('Please fill in every PIN field.')
      onCleanup(() => input.setCustomValidity(''))
    }
  })

  // A complete handler can submit the form immediately, so update the native input first.
  watch(
    modelValue,
    () => {
      if (isCompleted.value) props.onComplete?.(mountedValues.value)
    },
    { deep: true, flush: 'post' },
  )

  const context: PinInputRootContext = {
    modelValue,
    currentModelValue,
    mask,
    otp,
    placeholder,
    type,
    dir,
    disabled,
    isCompleted,
    inputElements,
    getModelIndex,
    onInputElementChange,
    isNumericMode,
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      placeholder: _placeholder,
      mask: _mask,
      otp: _otp,
      requireComplete: _requireComplete,
      type: _type,
      dir: _dir,
      disabled: _disabled,
      id,
      name,
      required,
      onUpdateModelValue: _onUpdateModelValue,
      onComplete: _onComplete,
      children,
      ...rest
    } = props
    const rendered =
      typeof children === 'function'
        ? children({ modelValue: modelValue.value })
        : children
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        dir={dir.value}
        data-complete={isCompleted.value ? '' : undefined}
        data-disabled={disabled.value ? '' : undefined}
      >
        {rendered}
        <VisuallyHidden
          as="input"
          elementRef={hiddenInput}
          feature="focusable"
          id={id}
          aria-hidden="true"
          tabindex="-1"
          value={mountedValues.value.join('')}
          name={name ?? ''}
          disabled={disabled.value}
          required={required === true}
          onFocus={() => {
            Array.from(inputElements.value)[0]?.focus()
          }}
        />
      </Primitive>
    )
    return createElement(PinInputContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'PinInputRoot')
