import { ref, useId } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  SelectGroupContext,
  useSelectGroupContext,
} from './context'
import type { SelectGroupContextValue } from './context'

export interface SelectGroupProps extends PrimitiveProps {}

export function SelectGroup(props: SelectGroupProps) {
  const {
    as = 'div',
    asChild = false,
    children,
    ...rest
  } = props
  const generatedId = useId()
  const context: SelectGroupContextValue = {
    id: ref(generatedId),
  }
  return (
    <SelectGroupContext.Provider value={context}>
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        role="group"
        aria-labelledby={context.id.value}
      >
        {children}
      </Primitive>
    </SelectGroupContext.Provider>
  )
}

export { useSelectGroupContext }
