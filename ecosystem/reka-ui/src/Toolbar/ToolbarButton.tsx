import { computed } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useRovingFocusItem } from '../internal/rovingFocus'

export interface ToolbarButtonProps extends PrimitiveProps {
  disabled?: boolean
}

export function ToolbarButton(props: ToolbarButtonProps) {
  const {
    as = 'button',
    asChild = false,
    disabled: _disabled,
    children,
    onKeyDown,
    ...rest
  } = props

  const disabled = () => props.disabled === true
  const roving = useRovingFocusItem({ disabled })

  const rovingLayout = computed(() => {
    const {
      onKeyDown: rovingKeyDown,
      tabindex: rovingTabIndex,
      ...rovingProps
    } = roving.attrs()
    return { rovingKeyDown, rovingTabIndex, rovingProps }
  })

  return (
    <Primitive
      {...rest}
      {...rovingLayout.value.rovingProps}
      as={as}
      asChild={asChild}
      disabled={disabled() ? true : undefined}
      tabIndex={rovingLayout.value.rovingTabIndex}
      onKeyDown={mergeEventHandlers(
        onKeyDown,
        rovingLayout.value.rovingKeyDown,
      )}
    >
      {children}
    </Primitive>
  )
}
