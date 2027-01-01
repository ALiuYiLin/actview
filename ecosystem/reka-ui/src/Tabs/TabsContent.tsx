import {
  computed,
  onBeforeUnmount,
  watch,
} from 'actview'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useTabsContext } from './context'
import type { TabsValue } from './context'
import { makeContentId, makeTriggerId, sameTabValue } from './utils'

export interface TabsContentProps extends PrimitiveProps {
  /** Value of the tab controlled by this panel. */
  value: TabsValue
  /** Keep the panel content present even while inactive. */
  forceMount?: boolean
}

export function TabsContent(props: TabsContentProps) {
  const {
    as = 'div',
    asChild = false,
    value: _value,
    forceMount = false,
    id: _id,
    style,
    children,
    ...rest
  } = props

  const context = useTabsContext('TabsContent')
  const selected = computed(() =>
    sameTabValue(context.modelValue.value, props.value),
  )
  const resolvedId = computed(
    () => props.id ?? makeContentId(context.baseId, props.value),
  )
  const triggerId = computed(
    () =>
      context.triggerIds.value.get(props.value) ??
      makeTriggerId(context.baseId, props.value),
  )

  let registeredValue: TabsValue | undefined
  let registeredId: string | undefined
  const unregisterId = (): void => {
    if (registeredValue === undefined || registeredId === undefined) return
    context.unregisterContentId(registeredValue, registeredId)
    registeredValue = undefined
    registeredId = undefined
  }
  watch(
    [() => props.value, resolvedId],
    ([value, id]) => {
      if (registeredValue !== undefined && registeredId !== undefined) {
        if (registeredValue !== value || registeredId !== id) unregisterId()
        else return
      }
      context.registerContentId(value, id)
      registeredValue = value
      registeredId = id
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(unregisterId)

  const present = computed(() => forceMount || selected.value)
  const showChildren = computed(
    () => forceMount || !context.unmountOnHide.value || selected.value,
  )
  const panelStyle = computed(() =>
    mergeStyle(style, present.value ? undefined : { display: 'none' }),
  )

  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      id={resolvedId.value}
      role="tabpanel"
      aria-labelledby={triggerId.value}
      data-state={selected.value ? 'active' : 'inactive'}
      data-orientation={context.orientation.value}
      tabIndex={0}
      hidden={!present.value}
      style={panelStyle.value}
    >
      {showChildren.value ? children : null}
    </Primitive>
  )
}
