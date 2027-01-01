import {
  computed,
  defineComponent,
  useId,
  watch,
} from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useListboxGroupContext } from './context'

export interface ListboxGroupLabelProps extends PrimitiveProps {
  for?: string
}

export const ListboxGroupLabel = defineComponent(
  function ListboxGroupLabel(props: ListboxGroupLabelProps) {
    const group = useListboxGroupContext()
    const generatedId = useId()
    const resolvedId = computed(
      () => props.id ?? group?.id.value ?? generatedId,
    )
    watch(
      resolvedId,
      (id) => {
        if (group) group.id.value = id
      },
      { immediate: true, flush: 'sync' },
    )

    return () => {
      const {
        as = 'div',
        asChild = false,
        id: _id,
        children,
        ...rest
      } = props
      return (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          id={resolvedId.value}
        >
          {children}
        </Primitive>
      )
    }
  },
  'ListboxGroupLabel',
)
