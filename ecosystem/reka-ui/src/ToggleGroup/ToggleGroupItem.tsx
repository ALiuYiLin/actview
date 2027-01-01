import {
  computed,
  defineComponent,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { containsValue, isEqualValue } from '../internal/equality'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useRovingFocusItem } from '../internal/rovingFocus'
import { useToggleGroupContext } from './context'

export interface ToggleGroupItemScope {
  modelValue: boolean
  pressed: boolean
  state: 'on' | 'off'
  disabled: boolean
}

export interface ToggleGroupItemProps extends PrimitiveProps {
  value: any
  disabled?: boolean
  children?: VNodeChildren | ((scope: ToggleGroupItemScope) => any)
}

export const ToggleGroupItem = defineComponent(function ToggleGroupItem(
  props: ToggleGroupItemProps,
) {
  const group = useToggleGroupContext('ToggleGroupItem')
  const pressed = computed(() => {
    if (group.isSingle.value) {
      return isEqualValue(group.modelValue.value, props.value)
    }
    return (
      Array.isArray(group.modelValue.value) &&
      containsValue(group.modelValue.value, props.value)
    )
  })
  const disabled = computed(
    () => group.disabled.value || props.disabled === true,
  )
  const roving = useRovingFocusItem({
    enabled: () => group.rovingFocus.value,
    disabled: () => disabled.value,
    active: () => pressed.value,
  })

  const toggle = (): void => {
    if (disabled.value) return
    group.changeValue(props.value)
  }
  const handleClick = (event: MouseEvent): void => {
    if (event.defaultPrevented) return
    toggle()
  }
  const handleOwnKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || disabled.value) return
    if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') {
      return
    }
    const target = event.target as HTMLElement | null
    if (target?.tagName === 'BUTTON' || target?.tagName === 'INPUT') return
    event.preventDefault()
    toggle()
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      value: _value,
      disabled: _disabled,
      children,
      onClick,
      onKeyDown,
      ...rest
    } = props
    const rovingAttrs = roving.attrs()
    const {
      onKeyDown: rovingKeyDown,
      tabindex: rovingTabIndex,
      ...rovingProps
    } = rovingAttrs
    const state = pressed.value ? 'on' : 'off'
    const rendered =
      typeof children === 'function'
        ? children({
            modelValue: pressed.value,
            pressed: pressed.value,
            state,
            disabled: disabled.value,
          })
        : children
    return (
      <Primitive
        {...rest}
        {...rovingProps}
        as={as}
        asChild={asChild}
        aria-pressed={pressed.value}
        data-state={state}
        data-disabled={disabled.value ? '' : undefined}
        disabled={disabled.value ? true : undefined}
        tabIndex={rovingTabIndex}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(
          mergeEventHandlers(onKeyDown, rovingKeyDown),
          handleOwnKeyDown,
        )}
      >
        {rendered}
      </Primitive>
    )
  }
}, 'ToggleGroupItem')
