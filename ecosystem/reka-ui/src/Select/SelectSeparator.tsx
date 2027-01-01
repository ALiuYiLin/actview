import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface SelectSeparatorProps extends PrimitiveProps {}

export function SelectSeparator(props: SelectSeparatorProps) {
  const {
    as = 'div',
    asChild = false,
    children,
    ...rest
  } = props
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      aria-hidden="true"
    >
      {children}
    </Primitive>
  )
}
