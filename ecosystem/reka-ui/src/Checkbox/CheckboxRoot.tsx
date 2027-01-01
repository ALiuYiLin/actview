import {
  computed,
  defineComponent,
  ref,
  useId,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { CheckboxContext } from './context'
import type { CheckboxContextValue } from './context'
import { getState, isEqualValue, isIndeterminate } from './utils'
import type { CheckedState } from './utils'

export interface CheckboxRootScope<
  TrueValue = boolean,
  FalseValue = TrueValue,
> {
  modelValue: TrueValue | FalseValue | 'indeterminate' | null | undefined
  state: CheckedState
}

export interface CheckboxRootProps<TrueValue = boolean, FalseValue = TrueValue>
  extends PrimitiveProps {
  /** Controlled value; `undefined` means uncontrolled. */
  modelValue?: TrueValue | FalseValue | 'indeterminate' | null
  /** Initial value for an uncontrolled checkbox. */
  defaultValue?: TrueValue | FalseValue | 'indeterminate'
  trueValue?: TrueValue
  falseValue?: FalseValue
  disabled?: boolean
  required?: boolean
  /** Name of the native hidden checkbox input used for form submission. */
  name?: string
  /** Value submitted when checked. Used with `name`. */
  value?: unknown
  /** Called with the requested next checked value. */
  onUpdateModelValue?: (value: TrueValue | FalseValue | 'indeterminate') => void
  children?:
    | VNodeChildren
    | ((scope: CheckboxRootScope<TrueValue, FalseValue>) => any)
}

const hiddenInputStyle = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  padding: 0,
  margin: '-1px',
  overflow: 'hidden',
  clip: 'rect(0, 0, 0, 0)',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
  border: 0,
  top: '-1px',
  left: '-1px',
}

export const CheckboxRoot = defineComponent(function CheckboxRoot(
  props: CheckboxRootProps<any, any>,
) {
  const trueValue = computed(() =>
    props.trueValue !== undefined ? props.trueValue : true,
  )
  const falseValue = computed(() =>
    props.falseValue !== undefined ? props.falseValue : false,
  )
  const initialDefault =
    props.defaultValue !== undefined ? props.defaultValue : falseValue.value
  const modelValue = useControllableState<any>({
    value: () => props.modelValue,
    defaultValue: initialDefault,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const disabled = computed(() => props.disabled === true)
  const state = computed<CheckedState>(() => {
    const value = modelValue.value
    if (isIndeterminate(value)) return 'indeterminate'
    return isEqualValue(value, trueValue.value) ? true : false
  })
  const generatedId = useId()
  const resolvedId = computed(() => props.id ?? generatedId)
  const elementRef = ref<HTMLElement | null>(null)

  const context: CheckboxContextValue = { state, disabled }

  function toggleValue(): void {
    if (disabled.value) return
    const next =
      state.value === true ? falseValue.value : trueValue.value
    modelValue.value = next
  }
  const handleClick = (event: MouseEvent): void => {
    if (disabled.value || event.defaultPrevented) return
    toggleValue()
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return
    if (event.key === 'Enter') {
      // WAI-ARIA checkboxes activate with Space, not Enter. For native buttons
      // this also prevents the synthetic click caused by Enter.
      event.preventDefault()
      return
    }
    if (event.key !== ' ' && event.key !== 'Spacebar') return
    const target = event.target as HTMLElement | null
    const nativeButton = target?.tagName === 'BUTTON' || target?.tagName === 'INPUT'
    if (nativeButton) return
    event.preventDefault()
    if (disabled.value) return
    toggleValue()
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      trueValue: _trueValue,
      falseValue: _falseValue,
      disabled: _disabled,
      required,
      name,
      value = 'on',
      id: _id,
      onUpdateModelValue: _onUpdateModelValue,
      style,
      children,
      onClick,
      onKeyDown,
      ...rest
    } = props
    const renderedChildren =
      typeof children === 'function'
        ? children({ modelValue: modelValue.value, state: state.value })
        : children

    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        id={resolvedId.value}
        role="checkbox"
        aria-checked={
          isIndeterminate(state.value) ? 'mixed' : state.value
        }
        aria-required={required ? true : undefined}
        aria-disabled={disabled.value ? 'true' : undefined}
        data-state={getState(state.value)}
        data-disabled={disabled.value ? '' : undefined}
        disabled={disabled.value ? true : undefined}
        style={style}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {renderedChildren}
      </Primitive>
    )

    const providerChildren: any[] = [root]
    if (name) {
      providerChildren.push(
        createElement('input', {
          type: 'checkbox',
          name,
          value: String(value ?? 'on'),
          checked: state.value === true,
          disabled: disabled.value,
          required: !!required,
          tabIndex: -1,
          'aria-hidden': 'true',
          'aria-label': name,
          'data-hidden': '',
          style: hiddenInputStyle,
        }),
      )
    }
    return createElement(CheckboxContext.Provider, {
      value: context,
      children:
        providerChildren.length === 1
          ? providerChildren[0]
          : providerChildren,
    })
  }
}, 'CheckboxRoot')
