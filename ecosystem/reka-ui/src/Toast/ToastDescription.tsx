import { defineComponent } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useToastRootContext } from './context'

export interface ToastDescriptionProps extends PrimitiveProps {}

export const ToastDescription = defineComponent(function ToastDescription(
  props: ToastDescriptionProps,
) {
  const rootContext = useToastRootContext('ToastDescription')

  return () => {
    const { children, ...rest } = props
    const toast = rootContext?.toast.value
    // A managed toast without a description renders nothing, unless children are given.
    if ((children === undefined || children === null) && toast && !toast.description)
      return null
    return (
      <Primitive {...rest}>
        {children ?? toast?.description}
      </Primitive>
    )
  }
}, 'ToastDescription')
