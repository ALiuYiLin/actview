import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface SelectIconProps extends PrimitiveProps {}

export function SelectIcon(props: SelectIconProps) {
  const {
    as = 'span',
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
      {children ?? (asChild ? undefined : '▼')}
    </Primitive>
  )
}
