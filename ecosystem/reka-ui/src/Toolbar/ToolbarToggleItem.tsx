import { computed } from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { containsValue, isEqualValue } from '../internal/equality'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import { useRovingFocusItem } from '../internal/rovingFocus'
import { useToggleGroupContext } from '../ToggleGroup/context'
import type { ToggleGroupItemScope } from '../ToggleGroup/ToggleGroupItem'
import type { PrimitiveProps } from '../internal/primitive'

export interface ToolbarToggleItemProps extends PrimitiveProps {
  value: any
  disabled?: boolean
  children?: VNodeChildren | ((scope: ToggleGroupItemScope) => any)
}

export function ToolbarToggleItem(props: ToolbarToggleItemProps) {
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

  const group = useToggleGroupContext('ToolbarToggleItem')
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
    disabled: () => disabled.value,
    // Toolbar items never claim the initial tab stop from pressed state. Reka
    // exposes the same behavior through its "no active item" provider.
    active: () => false,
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
    if (
      event.key !== 'Enter' &&
      event.key !== ' ' &&
      event.key !== 'Spacebar'
    ) {
      return
    }
    const target = event.target as HTMLElement | null
    if (target?.tagName === 'BUTTON' || target?.tagName === 'INPUT') return
    event.preventDefault()
    toggle()
  }

  const rovingLayout = computed(() => {
    const {
      onKeyDown: rovingKeyDown,
      tabindex: rovingTabIndex,
      ...rovingProps
    } = roving.attrs()
    return { rovingKeyDown, rovingTabIndex, rovingProps }
  })
  const state = computed(() => (pressed.value ? 'on' : 'off'))

  return (
    <Primitive
      {...rest}
      {...rovingLayout.value.rovingProps}
      as={as}
      asChild={asChild}
      aria-pressed={pressed.value}
      data-state={state.value}
      data-disabled={disabled.value ? '' : undefined}
      disabled={disabled.value ? true : undefined}
      tabIndex={rovingLayout.value.rovingTabIndex}
      onClick={mergeEventHandlers(onClick, handleClick)}
      onKeyDown={mergeEventHandlers(
        mergeEventHandlers(onKeyDown, rovingLayout.value.rovingKeyDown),
        handleOwnKeyDown,
      )}
    >
      {typeof children === 'function'
        ? children({
            modelValue: pressed.value,
            pressed: pressed.value,
            state: state.value,
            disabled: disabled.value,
          })
        : children}
    </Primitive>
  )
}
