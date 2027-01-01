import {
  computed,
  onBeforeUnmount,
  onMounted,
  ref,
  useId,
} from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { ComboboxGroupContext, useComboboxRootContext } from './context'
import type { ComboboxGroupContextValue } from './context'

export interface ComboboxGroupProps extends PrimitiveProps {}

export function ComboboxGroup(props: ComboboxGroupProps) {
  const {
    as = 'div',
    asChild = false,
    children,
    ...rest
  } = props
  const root = useComboboxRootContext('ComboboxGroup')
  const id = `${useId()}-combobox-group`
  const context: ComboboxGroupContextValue = {
    id: ref(id),
    labelId: ref(''),
  }
  const isRender = computed(() => {
    if (root.ignoreFilter.value || !root.filterSearch.value) return true
    return root.filterState.value.groups.has(id)
  })
  onMounted(() => {
    root.registerGroup(id)
  })
  onBeforeUnmount(() => {
    root.unregisterGroup(id)
  })
  return (
    <ComboboxGroupContext.Provider value={context}>
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        id={id}
        role="group"
        aria-labelledby={context.labelId.value || undefined}
        hidden={isRender.value ? undefined : true}
      >
        {children}
      </Primitive>
    </ComboboxGroupContext.Provider>
  )
}
