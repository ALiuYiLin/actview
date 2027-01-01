import { defineComponent, onBeforeUnmount, watch } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useDialogContext } from './context'

export interface DialogDescriptionProps extends PrimitiveProps {}

export const DialogDescription = defineComponent(function DialogDescription(
  props: DialogDescriptionProps,
) {
  const context = useDialogContext('DialogDescription')
  const resolvedId = (): string => props.id ?? context.generatedDescriptionId

  context.descriptionId.value = resolvedId()
  watch(
    () => props.id,
    () => {
      context.descriptionId.value = resolvedId()
    },
    { flush: 'sync' },
  )
  onBeforeUnmount(() => {
    context.descriptionId.value = context.generatedDescriptionId
  })

  return () => {
    const { as = 'p', asChild = false, children, ...rest } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        id={resolvedId()}
      >
        {children}
      </Primitive>
    )
  }
}, 'DialogDescription')
