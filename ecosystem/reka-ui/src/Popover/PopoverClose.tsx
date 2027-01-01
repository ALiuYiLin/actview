import { defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { usePopoverContext } from './context'

export interface PopoverCloseProps extends PrimitiveProps {}

export const PopoverClose = defineComponent(function PopoverClose(
  props: PopoverCloseProps,
) {
  const context = usePopoverContext('PopoverClose')
  const handleClose = (): void => {
    context.onOpenChange(false)
  }
  return () => {
    const {
      as = 'button',
      asChild = false,
      children,
      onClick,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        onClick={mergeEventHandlers(handleClose, onClick)}
      >
        {children}
      </Primitive>
    )
  }
}, 'PopoverClose')
