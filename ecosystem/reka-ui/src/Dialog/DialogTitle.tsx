import { onBeforeUnmount, watch } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useDialogContext } from './context'

export interface DialogTitleProps extends PrimitiveProps {}

export function DialogTitle(props: DialogTitleProps) {
  const { as = 'h2', asChild = false, children, ...rest } = props
  const context = useDialogContext('DialogTitle')
  const resolvedId = (): string => props.id ?? context.generatedTitleId

  context.titleId.value = resolvedId()
  watch(
    () => props.id,
    () => {
      context.titleId.value = resolvedId()
    },
    { flush: 'sync' },
  )
  onBeforeUnmount(() => {
    context.titleId.value = context.generatedTitleId
  })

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
