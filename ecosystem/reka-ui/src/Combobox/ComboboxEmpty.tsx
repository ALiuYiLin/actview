import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useComboboxRootContext } from './context'

export interface ComboboxEmptyProps extends PrimitiveProps {}

export function ComboboxEmpty(props: ComboboxEmptyProps) {
  const {
    as = 'div',
    asChild = false,
    children,
    ...rest
  } = props
  const root = useComboboxRootContext('ComboboxEmpty')
  return (
    <>
      {root.isEmpty.value ? (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          role="option"
          aria-disabled="true"
        >
          {children ?? 'No options'}
        </Primitive>
      ) : null}
    </>
  )
}
