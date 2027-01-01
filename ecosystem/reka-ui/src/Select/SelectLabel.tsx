import {
  computed,
  useId,
  watch,
} from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSelectGroupContext } from './context'

export interface SelectLabelProps extends PrimitiveProps {
  for?: string
}

export function SelectLabel(props: SelectLabelProps) {
  const {
    as = 'div',
    asChild = false,
    id,
    children,
    ...rest
  } = props
  const group = useSelectGroupContext()
  const generatedId = useId()
  const resolvedId = computed(
    () => id ?? group?.id.value ?? generatedId,
  )
  watch(
    resolvedId,
    (value) => {
      if (group) group.id.value = value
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
