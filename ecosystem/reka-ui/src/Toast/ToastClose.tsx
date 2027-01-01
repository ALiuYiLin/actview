import { defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useToastRootContext } from './context'

export interface ToastCloseProps extends PrimitiveProps {}

export const ToastClose = defineComponent(function ToastClose(
  props: ToastCloseProps,
) {
  const rootContext = useToastRootContext('ToastClose', true)!

  return () => {
    const {
      as = 'button',
      asChild = false,
      onClick,
      children,
      ...rest
    } = props

    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        type={as === 'button' ? 'button' : undefined}
        data-reka-toast-announce-exclude=""
        onClick={mergeEventHandlers(onClick, (event: MouseEvent) => {
          rootContext.onClose(event)
        })}
      >
        {children}
      </Primitive>
    )
  }
}, 'ToastClose')
