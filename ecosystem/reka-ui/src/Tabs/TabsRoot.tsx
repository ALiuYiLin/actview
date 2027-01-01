import {
  computed,
  defineComponent,
  ref,
  useId,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import { TabsContext } from './context'
import type {
  TabsActivationMode,
  TabsContextValue,
  TabsDirection,
  TabsOrientation,
  TabsTriggerRecord,
  TabsValue,
} from './context'

export interface TabsRootScope<T extends TabsValue = TabsValue> {
  modelValue: T | undefined
}

export interface TabsRootProps<T extends TabsValue = TabsValue> extends PrimitiveProps {
  /** Controlled active tab. */
  modelValue?: T
  /** Initially active tab. */
  defaultValue?: T
  /** Called with the requested active tab. */
  onUpdateModelValue?: (value: T) => void
  /** Arrow-key axis. Defaults to horizontal. */
  orientation?: TabsOrientation
  /** Automatic activates on focus; manual waits for Enter/Space/click. */
  activationMode?: TabsActivationMode
  /** Reading direction used when swapping horizontal arrow keys. */
  dir?: TabsDirection
  /** Unmount the children of hidden panels while keeping the panel mounted. */
  unmountOnHide?: boolean
  children?: VNodeChildren | ((scope: TabsRootScope<T>) => any)
}

export const TabsRoot = defineComponent(function TabsRoot(
  props: TabsRootProps<TabsValue>,
) {
  const modelValue = useControllableState<TabsValue | undefined>({
    value: () => props.modelValue,
    defaultValue: props.defaultValue,
    onChange: (value) => {
      if (value !== undefined) props.onUpdateModelValue?.(value)
    },
  })
  const orientation = computed<TabsOrientation>(() => props.orientation ?? 'horizontal')
  const activationMode = computed<TabsActivationMode>(() => props.activationMode ?? 'automatic')
  const dir = computed<TabsDirection>(() => props.dir ?? 'ltr')
  const unmountOnHide = computed(() => props.unmountOnHide !== false)
  const baseId = useId()
  const tabsList = ref<HTMLElement | null>(null)
  const triggerIds = ref(new Map<TabsValue, string>())
  const contentIds = ref(new Map<TabsValue, string>())
  const triggerItems = ref<TabsTriggerRecord[]>([])

  const firstEnabledValue = computed<TabsValue | undefined>(() => {
    for (const item of triggerItems.value) {
      if (!item.disabled()) return item.value()
    }
    return undefined
  })

  const registerTrigger = (item: TabsTriggerRecord): void => {
    triggerItems.value = [...triggerItems.value, item]
  }
  const unregisterTrigger = (item: TabsTriggerRecord): void => {
    triggerItems.value = triggerItems.value.filter((current) => current !== item)
  }
  const registerTriggerId = (value: TabsValue, id: string): void => {
    const next = new Map(triggerIds.value)
    next.set(value, id)
    triggerIds.value = next
  }
  const unregisterTriggerId = (value: TabsValue, id: string): void => {
    if (triggerIds.value.get(value) !== id) return
    const next = new Map(triggerIds.value)
    next.delete(value)
    triggerIds.value = next
  }
  const registerContentId = (value: TabsValue, id: string): void => {
    const next = new Map(contentIds.value)
    next.set(value, id)
    contentIds.value = next
  }
  const unregisterContentId = (value: TabsValue, id: string): void => {
    if (contentIds.value.get(value) !== id) return
    const next = new Map(contentIds.value)
    next.delete(value)
    contentIds.value = next
  }

  const context: TabsContextValue = {
    baseId,
    modelValue,
    setValue: (value) => {
      modelValue.value = value
    },
    orientation,
    activationMode,
    dir,
    unmountOnHide,
    tabsList,
    triggerIds,
    contentIds,
    firstEnabledValue,
    registerTrigger,
    unregisterTrigger,
    registerTriggerId,
    unregisterTriggerId,
    registerContentId,
    unregisterContentId,
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      onUpdateModelValue: _onUpdateModelValue,
      orientation: _orientation,
      activationMode: _activationMode,
      dir: _dir,
      unmountOnHide: _unmountOnHide,
      children,
      ...rest
    } = props
    const rendered =
      typeof children === 'function'
        ? children({ modelValue: modelValue.value as TabsValue | undefined })
        : children
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        dir={dir.value}
        data-orientation={orientation.value}
      >
        {rendered}
      </Primitive>
    )
    return createElement(TabsContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'TabsRoot')
