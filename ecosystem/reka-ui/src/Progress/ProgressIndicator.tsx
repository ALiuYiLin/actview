import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useProgressContext } from './context'

export interface ProgressIndicatorProps extends PrimitiveProps {}

export function ProgressIndicator(props: ProgressIndicatorProps) {
  const { as = 'div', asChild = false, children, ...rest } = props
  const context = useProgressContext('ProgressIndicator')
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      data-state={context.progressState.value}
      data-value={context.modelValue.value ?? undefined}
      data-max={context.max.value}
    >
      {children}
    </Primitive>
  )
}
