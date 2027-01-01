import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  useId,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  ListboxItemContext,
  useListboxRootContext,
} from './context'
import type { ListboxItemContextValue } from './context'

export type ListboxItemSelectEvent<T = any> = CustomEvent<{
  originalEvent: Event
  value: T
}>

export interface ListboxItemScope {
  selected: boolean
}

export interface ListboxItemProps extends PrimitiveProps {
  value: any
  disabled?: boolean
  /** Called when the item is selected; call `event.preventDefault()` to cancel. */
  onSelect?: (event: ListboxItemSelectEvent) => void
  children?: VNodeChildren | ((scope: ListboxItemScope) => any)
}

export const ListboxItem = defineComponent(function ListboxItem(
  props: ListboxItemProps,
) {
  const root = useListboxRootContext('ListboxItem')
  const elementRef = ref<HTMLElement | null>(null)
  const generatedId = useId()
  const resolvedId = computed(() => props.id ?? generatedId)
  const isSelected = computed(() => root.isSelected(props.value))
  const disabled = computed(
    () => root.disabled.value || props.disabled === true,
  )
  const isHighlighted = computed(
    () =>
      root.highlightedElement.value != null &&
      root.highlightedElement.value === elementRef.value,
  )

  const record = {
    value: () => props.value,
    disabled: () => disabled.value,
    element: () => elementRef.value,
    id: () => resolvedId.value as string | undefined,
  }
  root.registerItem(record)
  onBeforeUnmount(() => {
    if (root.highlightedElement.value === elementRef.value) {
      root.highlightedElement.value = null
    }
    root.unregisterItem(record)
  })

  const itemContext: ListboxItemContextValue = { isSelected }

  function select(originalEvent: Event): void {
    const event = new CustomEvent('listbox.select', {
      cancelable: true,
      detail: { originalEvent, value: props.value },
    }) as ListboxItemSelectEvent
    props.onSelect?.(event)
    if (event.defaultPrevented) return
    if (disabled.value) return
    const element = elementRef.value
    if (!element) return
    root.selectItem(element, props.value)
  }
  const handleClick = (event: MouseEvent): void => {
    select(event)
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key !== ' ' && event.key !== 'Spacebar') return
    event.preventDefault()
    select(event)
  }
  const handlePointerMove = (): void => {
    const element = elementRef.value
    if (!element) return
    if (root.highlightedElement.value === element) return
    if (root.highlightOnHover.value) {
      root.changeHighlight(element, false, false)
    }
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      value: _value,
      disabled: _disabled,
      onSelect: _onSelect,
      id: _id,
      children,
      onClick,
      onKeyDown,
      onPointerMove,
      ...rest
    } = props
    const rendered =
      typeof children === 'function'
        ? children({ selected: isSelected.value })
        : children
    const highlighted = isHighlighted.value
    return createElement(ListboxItemContext.Provider, {
      value: itemContext,
      children: (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          elementRef={elementRef}
          id={resolvedId.value}
          role="option"
          tabIndex={
            root.focusable.value ? (highlighted ? 0 : -1) : -1
          }
          aria-selected={isSelected.value}
          aria-disabled={disabled.value || undefined}
          data-disabled={disabled.value ? '' : undefined}
          data-highlighted={highlighted ? '' : undefined}
          data-state={isSelected.value ? 'checked' : 'unchecked'}
          disabled={disabled.value ? true : undefined}
          onClick={mergeEventHandlers(onClick, handleClick)}
          onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
          onPointerMove={mergeEventHandlers(
            onPointerMove,
            handlePointerMove,
          )}
        >
          {rendered}
        </Primitive>
      ),
    })
  }
}, 'ListboxItem')
