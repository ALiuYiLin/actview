import { computed } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useToastRootContext } from './context'

export interface ToastTitleProps extends PrimitiveProps {}

export function ToastTitle(props: ToastTitleProps) {
  const { children, ...rest } = props
  const rootContext = useToastRootContext('ToastTitle')
  const toast = computed(() => rootContext?.toast.value)
  const hasContent = computed(
    () =>
      !(
        (children === undefined || children === null) &&
        toast.value &&
        !toast.value.title
      ),
  )

  return (
    <>
      {hasContent.value
        ? (
            <Primitive {...rest}>
              {children ?? toast.value?.title}
            </Primitive>
          )
        : null}
    </>
  )
}
