import { ref, useId } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { ListboxGroupContext } from './context'
import type { ListboxGroupContextValue } from './context'

export interface ListboxGroupProps extends PrimitiveProps {}

export function ListboxGroup(props: ListboxGroupProps) {
  const {
    as = 'div',
    asChild = false,
    children,
    ...rest
  } = props
  const generatedId = useId()
  const context: ListboxGroupContextValue = {
    id: ref(generatedId),
  }

  return (
    <ListboxGroupContext.Provider value={context}>
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        role="group"
        aria-labelledby={context.id.value}
      >
        {children}
      </Primitive>
    </ListboxGroupContext.Provider>
  )
}
