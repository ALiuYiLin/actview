import {
  computed,
  defineComponent,
  ref,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { HiddenInput } from '../internal/hiddenInput'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { SwitchContext } from './context'
import type { SwitchContextValue } from './context'

export interface SwitchRootScope<
  TrueValue = boolean,
  FalseValue = TrueValue,
> {
  modelValue: TrueValue | FalseValue | null | undefined
  checked: boolean
}

export interface SwitchRootProps<
  TrueValue = boolean,
  FalseValue = TrueValue,
> extends PrimitiveProps {
  modelValue?: TrueValue | FalseValue | null
  defaultValue?: TrueValue | FalseValue
  trueValue?: TrueValue
  falseValue?: FalseValue
  disabled?: boolean
  id?: string
  /** Value submitted by the hidden native checkbox when checked. */
  value?: string
  name?: string
  required?: boolean
  onUpdateModelValue?: (value: TrueValue | FalseValue) => void
  children?:
    | VNodeChildren
    | ((scope: SwitchRootScope<TrueValue, FalseValue>) => any)
}

export const SwitchRoot = defineComponent(function SwitchRoot(
  props: SwitchRootProps<any, any>,
) {
  const trueValue = computed(() =>
    props.trueValue !== undefined ? props.trueValue : true,
  )
  const falseValue = computed(() =>
    props.falseValue !== undefined ? props.falseValue : false,
  )
  const initialDefault =
    props.defaultValue !== undefined ? props.defaultValue : falseValue.value
  const model = useControllableState<any>({
    value: () => props.modelValue,
    defaultValue: initialDefault,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })
  const disabled = computed(() => props.disabled === true)
  const checked = computed(() => Object.is(model.value, trueValue.value))
  const elementRef = ref<HTMLElement | null>(null)

  const toggleCheck = (): void => {
    if (disabled.value) return
    model.value = checked.value ? falseValue.value : trueValue.value
  }
  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) return
    toggleCheck()
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented) return
    const target = event.target as HTMLElement | null
    if (event.key === 'Enter') {
      if (target?.tagName === 'INPUT') return
      event.preventDefault()
      toggleCheck()
      return
    }
    if (event.key !== ' ' && event.key !== 'Spacebar') return
    // Native buttons and native checkbox inputs already synthesize their own
    // Space click; custom asChild targets need the explicit path.
    if (target?.tagName === 'BUTTON' || target?.tagName === 'INPUT') return
    event.preventDefault()
    toggleCheck()
  }

  const context: SwitchContextValue = { checked, disabled, toggleCheck }

  return () => {
    const {
      as = 'button',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      trueValue: _trueValue,
      falseValue: _falseValue,
      disabled: _disabled,
      value = 'on',
      name,
      required,
      id,
      onUpdateModelValue: _onUpdateModelValue,
      children,
      onClick,
      onKeyDown,
      ...rest
    } = props
    const rendered =
      typeof children === 'function'
        ? children({ modelValue: model.value, checked: checked.value })
        : children
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        id={id}
        role="switch"
        aria-checked={checked.value}
        aria-required={required ? true : undefined}
        data-state={checked.value ? 'checked' : 'unchecked'}
        data-disabled={disabled.value ? '' : undefined}
        disabled={disabled.value ? true : undefined}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
      >
        {rendered}
      </Primitive>
    )
    const providerChildren: any[] = [root]
    if (name) {
      providerChildren.push(
        <HiddenInput
          name={name}
          value={value}
          checked={checked.value}
          disabled={disabled.value}
          required={required === true}
        />,
      )
    }
    return createElement(SwitchContext.Provider, {
      value: context,
      children:
        providerChildren.length === 1 ? providerChildren[0] : providerChildren,
    })
  }
}, 'SwitchRoot')
