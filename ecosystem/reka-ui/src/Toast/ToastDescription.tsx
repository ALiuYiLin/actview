import { computed } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useToastRootContext } from './context'

export interface ToastDescriptionProps extends PrimitiveProps {}

export function ToastDescription(props: ToastDescriptionProps) {
  const { children, ...rest } = props
  const rootContext = useToastRootContext('ToastDescription')
  const toast = computed(() => rootContext?.toast.value)
  const hasContent = computed(
    () =>
      !(
        (children === undefined || children === null) &&
        toast.value &&
        !toast.value.description
      ),
  )

  return (
    <>
      {hasContent.value
        ? (
            <Primitive {...rest}>
              {children ?? toast.value?.description}
            </Primitive>
          )
        : null}
    </>
  )
}
