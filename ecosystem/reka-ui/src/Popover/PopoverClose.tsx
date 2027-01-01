import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { usePopoverContext } from './context'

export interface PopoverCloseProps extends PrimitiveProps {}

export function PopoverClose(props: PopoverCloseProps) {
  const {
    as = 'button',
    asChild = false,
    children,
    onClick,
    ...rest
  } = props
  const context = usePopoverContext('PopoverClose')
  const handleClose = (): void => {
    context.onOpenChange(false)
  }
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
