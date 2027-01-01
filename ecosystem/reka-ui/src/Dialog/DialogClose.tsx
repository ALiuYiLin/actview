import { defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useDialogContext } from './context'

export interface DialogCloseProps extends PrimitiveProps {}

export const DialogClose = defineComponent(function DialogClose(
  props: DialogCloseProps,
) {
  const context = useDialogContext('DialogClose')
  const handleClose = (): void => {
    context.close('trigger')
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
}, 'DialogClose')
