import { defineComponent } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useToastRootContext } from './context'

export interface ToastTitleProps extends PrimitiveProps {}

export const ToastTitle = defineComponent(function ToastTitle(
  props: ToastTitleProps,
) {
  const rootContext = useToastRootContext('ToastTitle')

  return () => {
    const { children, ...rest } = props
    const toast = rootContext?.toast.value
    // A managed toast without a title renders nothing, unless children are given.
    if ((children === undefined || children === null) && toast && !toast.title)
      return null
    return (
      <Primitive {...rest}>
        {children ?? toast?.title}
      </Primitive>
    )
  }
}, 'ToastTitle')
