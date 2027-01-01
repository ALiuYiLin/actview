import { defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useRovingFocusItem } from '../internal/rovingFocus'

export interface ToolbarButtonProps extends PrimitiveProps {
  disabled?: boolean
}

export const ToolbarButton = defineComponent(function ToolbarButton(
  props: ToolbarButtonProps,
) {
  const disabled = () => props.disabled === true
  const roving = useRovingFocusItem({ disabled })

  return () => {
    const {
      as = 'button',
      asChild = false,
      disabled: _disabled,
      children,
      onKeyDown,
      ...rest
    } = props
    const rovingAttrs = roving.attrs()
    const {
      onKeyDown: rovingKeyDown,
      tabindex: rovingTabIndex,
      ...rovingProps
    } = rovingAttrs
    return (
      <Primitive
        {...rest}
        {...rovingProps}
        as={as}
        asChild={asChild}
        disabled={disabled() ? true : undefined}
        tabIndex={rovingTabIndex}
        onKeyDown={mergeEventHandlers(onKeyDown, rovingKeyDown)}
      >
        {children}
      </Primitive>
    )
  }
}, 'ToolbarButton')
