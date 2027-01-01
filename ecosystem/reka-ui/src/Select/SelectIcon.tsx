import { defineComponent } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface SelectIconProps extends PrimitiveProps {}

export const SelectIcon = defineComponent(function SelectIcon(
  props: SelectIconProps,
) {
  return () => {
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
}, 'SelectIcon')
