import { defineComponent, ref, useId } from 'actview'
import { createElement } from '@actview/jsx'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { ListboxGroupContext } from './context'
import type { ListboxGroupContextValue } from './context'

export interface ListboxGroupProps extends PrimitiveProps {}

export const ListboxGroup = defineComponent(function ListboxGroup(
  props: ListboxGroupProps,
) {
  const generatedId = useId()
  const context: ListboxGroupContextValue = {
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
    return createElement(ListboxGroupContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'ListboxGroup')
