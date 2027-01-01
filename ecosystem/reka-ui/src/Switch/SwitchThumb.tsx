import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSwitchContext } from './context'

export interface SwitchThumbProps extends PrimitiveProps {}

export function SwitchThumb(props: SwitchThumbProps) {
  const { as = 'span', asChild = false, children, ...rest } = props
  const context = useSwitchContext('SwitchThumb')
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      data-state={context.checked.value ? 'checked' : 'unchecked'}
      data-disabled={context.disabled.value ? '' : undefined}
    >
      {children}
    </Primitive>
  )
}
