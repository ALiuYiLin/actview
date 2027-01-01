import {
  computed,
  defineComponent,
  onBeforeUnmount,
  watch,
} from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useTabsContext } from './context'
import type { TabsValue } from './context'
import { makeTriggerId, sameTabValue } from './utils'

export interface TabsTriggerProps extends PrimitiveProps {
  /** Unique value associating this trigger with a panel. */
  value: TabsValue
  disabled?: boolean
}

export const TabsTrigger = defineComponent(function TabsTrigger(
  props: TabsTriggerProps,
) {
  const context = useTabsContext('TabsTrigger')
  const selected = computed(() =>
    sameTabValue(context.modelValue.value, props.value),
  )
  const resolvedId = computed(
    () => props.id ?? makeTriggerId(context.baseId, props.value),
  )
  const contentId = computed(() => context.contentIds.value.get(props.value))
  const tabbable = computed(() => {
    if (props.disabled) return false
    if (selected.value) return true
    return (
      context.modelValue.value === undefined &&
      context.firstEnabledValue.value !== undefined &&
      sameTabValue(context.firstEnabledValue.value, props.value)
    )
  })

  let registeredValue: TabsValue | undefined
  let registeredId: string | undefined
  const unregisterId = (): void => {
    if (registeredValue === undefined || registeredId === undefined) return
    context.unregisterTriggerId(registeredValue, registeredId)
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
      context.registerTriggerId(value, id)
      registeredValue = value
      registeredId = id
    },
    { immediate: true, flush: 'sync' },
  )

  const record = {
    value: () => props.value,
    disabled: () => props.disabled === true,
  }
  context.registerTrigger(record)
  onBeforeUnmount(() => {
    context.unregisterTrigger(record)
    unregisterId()
  })

  let pointerFocus = false
  const handlePointerDown = (): void => {
    pointerFocus = true
  }
  const handleFocus = (): void => {
    if (pointerFocus) {
      pointerFocus = false
      return
    }
    if (props.disabled) return
    if (
      !selected.value &&
      context.activationMode.value === 'automatic'
    ) {
      context.setValue(props.value)
    }
  }
  const handleBlur = (): void => {
    pointerFocus = false
  }
  const handleClick = (event: MouseEvent): void => {
    pointerFocus = false
    if (props.disabled || event.defaultPrevented) return
    context.setValue(props.value)
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (props.disabled || event.defaultPrevented) return
    if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') {
      return
    }
    event.preventDefault()
    if (!selected.value) context.setValue(props.value)
  }

  return () => {
    const {
      as = 'button',
      asChild = false,
      value: _value,
      disabled,
      id: _id,
      children,
      onClick,
      onKeyDown,
      onFocus,
      onBlur,
      onPointerDown,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        id={resolvedId.value}
        role="tab"
        aria-selected={selected.value ? 'true' : 'false'}
        aria-controls={contentId.value}
        data-state={selected.value ? 'active' : 'inactive'}
        data-orientation={context.orientation.value}
        data-disabled={disabled ? '' : undefined}
        disabled={disabled ? true : undefined}
        tabIndex={tabbable.value ? 0 : -1}
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
        onFocus={mergeEventHandlers(onFocus, handleFocus)}
        onBlur={mergeEventHandlers(onBlur, handleBlur)}
        onPointerDown={mergeEventHandlers(onPointerDown, handlePointerDown)}
      >
        {children}
      </Primitive>
    )
  }
}, 'TabsTrigger')
