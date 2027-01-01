import {
  computed,
  useId,
  watch,
} from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useListboxGroupContext } from './context'

export interface ListboxGroupLabelProps extends PrimitiveProps {
  for?: string
}

export function ListboxGroupLabel(props: ListboxGroupLabelProps) {
  const {
    as = 'div',
    asChild = false,
    id,
    children,
    ...rest
  } = props
  const group = useListboxGroupContext()
  const generatedId = useId()
  const resolvedId = computed(
    () => id ?? group?.id.value ?? generatedId,
  )
  watch(
    resolvedId,
    (id) => {
      if (group) group.id.value = id
    },
    { immediate: true, flush: 'sync' },
  )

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
