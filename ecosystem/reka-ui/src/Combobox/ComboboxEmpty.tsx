import { defineComponent } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useComboboxRootContext } from './context'

export interface ComboboxEmptyProps extends PrimitiveProps {}

export const ComboboxEmpty = defineComponent(function ComboboxEmpty(
  props: ComboboxEmptyProps,
) {
  const root = useComboboxRootContext('ComboboxEmpty')
  return () => {
    if (!root.isEmpty.value) return null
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
        role="option"
        aria-disabled="true"
      >
        {children ?? 'No options'}
      </Primitive>
    )
  }
}, 'ComboboxEmpty')
