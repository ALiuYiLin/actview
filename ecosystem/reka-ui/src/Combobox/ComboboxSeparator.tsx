import { defineComponent } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface ComboboxSeparatorProps extends PrimitiveProps {}

export const ComboboxSeparator = defineComponent(
  function ComboboxSeparator(props: ComboboxSeparatorProps) {
    return () => {
      const {
        as = 'div',
        asChild = false,
        children,
        ...rest
      } = props
      return (
        <Primitive {...rest} as={as} asChild={asChild} aria-hidden="true">
          {children}
        </Primitive>
      )
    }
  },
  'ComboboxSeparator',
)
