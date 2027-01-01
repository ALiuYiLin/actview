import {
  computed,
  useId,
  watch,
} from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useComboboxGroupContext } from './context'

export interface ComboboxLabelProps extends PrimitiveProps {
  for?: string
}

export function ComboboxLabel(props: ComboboxLabelProps) {
  const {
    as = 'div',
    asChild = false,
    id,
    children,
    ...rest
  } = props
  const group = useComboboxGroupContext()
  const generatedId = `${useId()}-combobox-group-label`
  const resolvedId = computed(
    () =>
      id ??
      (group ? group.labelId.value || generatedId : generatedId),
  )
  watch(
    resolvedId,
    (value) => {
      if (group) group.labelId.value = value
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
