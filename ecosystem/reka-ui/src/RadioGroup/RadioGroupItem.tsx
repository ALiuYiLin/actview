import {
  computed,
  defineComponent,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { isEqualValue } from '../internal/equality'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useRovingFocusItem } from '../internal/rovingFocus'
import {
  RadioGroupItemContext,
  useRadioGroupContext,
} from './context'
import type { RadioGroupItemContextValue } from './context'

export interface RadioGroupItemScope {
  checked: boolean
  disabled: boolean
  required: boolean
}

export interface RadioGroupItemProps extends PrimitiveProps {
  value?: any
  disabled?: boolean
  children?: VNodeChildren | ((scope: RadioGroupItemScope) => any)
}

export const RadioGroupItem = defineComponent(function RadioGroupItem(
  props: RadioGroupItemProps,
) {
  const group = useRadioGroupContext('RadioGroupItem')
  const checked = computed(() =>
    isEqualValue(group.modelValue.value, props.value),
  )
  const disabled = computed(
    () => group.disabled.value || props.disabled === true,
  )
  const required = computed(
    () => group.required.value || props.required === true,
  )
  const roving = useRovingFocusItem({
    disabled: () => disabled.value,
    active: () => checked.value,
  })

  const select = (): void => {
    if (disabled.value) return
    group.changeValue(props.value)
  }
  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) return
    select()
  }
  const handleFocus = (): void => {
    if (
      !disabled.value &&
      !checked.value &&
      roving.isArrowNavigating()
    ) {
      select()
    }
  }
  const handleOwnKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || disabled.value) return
    if (event.key === 'Enter') {
      event.preventDefault()
      return
    }
    if (event.key !== ' ' && event.key !== 'Spacebar') return
    const target = event.target as HTMLElement | null
    if (target?.tagName === 'BUTTON' || target?.tagName === 'INPUT') return
    event.preventDefault()
    select()
  }
  const itemContext: RadioGroupItemContextValue = { checked, disabled }

  return () => {
    const {
      as = 'button',
      asChild = false,
      value,
      disabled: _disabled,
      children,
      onClick,
      onKeyDown,
      onFocus,
      ...rest
    } = props
    const rovingAttrs = roving.attrs()
    const {
      onKeyDown: rovingKeyDown,
      onFocus: rovingFocus,
      tabindex: rovingTabIndex,
      ...rovingProps
    } = rovingAttrs
    const rendered =
      typeof children === 'function'
        ? children({
            checked: checked.value,
            disabled: disabled.value,
            required: required.value,
          })
        : children
    const root = (
      <Primitive
        {...rest}
        {...rovingProps}
        as={as}
        asChild={asChild}
        role="radio"
        value={value}
        aria-checked={checked.value}
        aria-required={required.value ? true : undefined}
        data-state={checked.value ? 'checked' : 'unchecked'}
        data-disabled={disabled.value ? '' : undefined}
        disabled={disabled.value ? true : undefined}
        tabIndex={rovingTabIndex}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(
          mergeEventHandlers(onKeyDown, rovingKeyDown),
          handleOwnKeyDown,
        )}
        onFocus={mergeEventHandlers(mergeEventHandlers(onFocus, rovingFocus), handleFocus)}
      >
        {rendered}
      </Primitive>
    )
    return createElement(RadioGroupItemContext.Provider, {
      value: itemContext,
      children: root,
    })
  }
}, 'RadioGroupItem')
