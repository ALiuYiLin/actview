import {
  computed,
  defineComponent,
  useId,
  watch,
} from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useComboboxGroupContext } from './context'

export interface ComboboxLabelProps extends PrimitiveProps {
  for?: string
}

export const ComboboxLabel = defineComponent(function ComboboxLabel(
  props: ComboboxLabelProps,
) {
  const group = useComboboxGroupContext()
  const generatedId = `${useId()}-combobox-group-label`
  const resolvedId = computed(
    () =>
      props.id ??
      (group ? group.labelId.value || generatedId : generatedId),
  )
  watch(
    resolvedId,
    (id) => {
      if (group) group.labelId.value = id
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
}, 'ComboboxLabel')
