import { defineComponent, ref, useId } from 'actview'
import { createElement } from '@actview/jsx'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  SelectGroupContext,
  useSelectGroupContext,
} from './context'
import type { SelectGroupContextValue } from './context'

export interface SelectGroupProps extends PrimitiveProps {}

export const SelectGroup = defineComponent(function SelectGroup(
  props: SelectGroupProps,
) {
  const generatedId = useId()
  const context: SelectGroupContextValue = {
    id: ref(generatedId),
  }
  return () => {
    const {
      as = 'div',
      asChild = false,
      children,
      ...rest
    } = props
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        role="group"
        aria-labelledby={context.id.value}
      >
        {children}
      </Primitive>
    )
    return createElement(SelectGroupContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'SelectGroup')

export { useSelectGroupContext }
