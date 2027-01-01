import { defineComponent } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useProgressContext } from './context'

export interface ProgressIndicatorProps extends PrimitiveProps {}

export const ProgressIndicator = defineComponent(function ProgressIndicator(
  props: ProgressIndicatorProps,
) {
  const context = useProgressContext('ProgressIndicator')
  return () => {
    const { as = 'div', asChild = false, children, ...rest } = props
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
}, 'ProgressIndicator')
