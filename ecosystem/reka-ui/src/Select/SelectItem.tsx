import {
  computed,
  onBeforeUnmount,
  ref,
  useId,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { focusElement, getActiveElement } from '../internal/dom'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  SelectItemContext,
  useSelectContentContext,
  useSelectRootContext,
} from './context'
import type {
  SelectItemContextValue,
  SelectOptionRecord,
} from './context'
import { SELECTION_KEYS } from './utils'

export type SelectItemSelectEvent<T = any> = CustomEvent<{
  originalEvent: Event
  value: T
}>

export interface SelectItemScope {
  selected: boolean
}

export interface SelectItemProps extends PrimitiveProps {
  value: any
  disabled?: boolean
  /** Optional text used for typeahead instead of the item text content. */
  textValue?: string
  /** Called when the item is selected; call `event.preventDefault()` to cancel. */
  onSelect?: (event: SelectItemSelectEvent) => void
  children?: VNodeChildren | ((scope: SelectItemScope) => any)
}

export function SelectItem(props: SelectItemProps) {
  const {
    as = 'div',
    asChild = false,
    value,
    disabled: disabledProp,
    textValue,
    onSelect,
    children,
    onClick,
    onKeyDown,
    onKeyUp,
    onPointerDown,
    onPointerUp,
    onPointerMove,
    onPointerLeave,
    onFocus,
    onBlur,
    ...rest
  } = props
  if (value === '') {
    throw new Error(
      '[reka-ui] SelectItem must not have an empty string value; Select reserves "" to clear the selection and show the placeholder.',
    )
  }
  const root = useSelectRootContext('SelectItem')
  const content = useSelectContentContext()
  const elementRef = ref<HTMLElement | null>(null)
  const textId = ref(`${useId()}-select-item-text`)
  const textRef = ref<HTMLElement | null>(null)
  const isSelected = computed(() =>
    root.isSelectedValue(value),
  )
  const disabled = computed(
    () => root.disabled.value || disabledProp === true,
  )
  const isFocused = ref(false)

  const record: SelectOptionRecord = {
    value,
    disabled: () => disabled.value,
    textContent: () =>
      (
        textValue ||
        textRef.value?.textContent ||
        elementRef.value?.textContent ||
        ''
      ).trim(),
    element: () => elementRef.value,
    textId: () => textId.value,
  }
  root.addOption(record)
  onBeforeUnmount(() => {
    root.removeOption(record)
    root.notifyOptionTextChange()
  })

  const itemContext: SelectItemContextValue = {
    value,
    textId,
    textRef,
    isSelected,
    disabled,
  }

  const selectEvent = (
    originalEvent: Event,
  ): SelectItemSelectEvent => {
    const event = new CustomEvent('select.select', {
      cancelable: true,
      detail: { originalEvent, value },
    }) as SelectItemSelectEvent
    onSelect?.(event)
    return event
  }
  const handleSelect = (originalEvent: Event): void => {
    if (disabled.value) return
    const event = selectEvent(originalEvent)
    if (event.defaultPrevented) return
    root.onValueChange(value)
    if (!root.multiple.value) root.onOpenChange(false)
  }
  const handleSelectCustomEvent = (
    originalEvent: Event,
  ): void => {
    if (disabled.value) return
    handleSelect(originalEvent)
  }
  const typeaheadSelect = (originalEvent: KeyboardEvent): void => {
    if (disabled.value) return
    const event = selectEvent(originalEvent)
    if (!event.defaultPrevented) root.onValueChange(value)
  }
  // Expose the typeahead entry on the record for the trigger.
  record.typeaheadSelect = typeaheadSelect

  let touchPressStarted = false
  let tapPointerUp: PointerEvent | undefined
  let isSelectionKeyDown = false

  const handlePointerDown = (
    event: PointerEvent,
  ): void => {
    touchPressStarted = event.pointerType === 'touch'
    tapPointerUp = undefined
    if (!touchPressStarted) {
      focusElement(event.currentTarget as HTMLElement | null, {
        preventScroll: true,
      })
    }
  }
  const handlePointerUp = (event: PointerEvent): void => {
    if (event.pointerType !== 'touch') handleSelectCustomEvent(event)
    else if (touchPressStarted) tapPointerUp = event
  }
  const handleClick = (event: MouseEvent): void => {
    const startedOnItem = touchPressStarted
    const pointerUp = tapPointerUp
    touchPressStarted = false
    tapPointerUp = undefined
    if (event.defaultPrevented) return
    const isVirtualClick = event.detail === 0 && !isSelectionKeyDown
    if (startedOnItem || isVirtualClick) {
      handleSelectCustomEvent(
        pointerUp ?? (event as unknown as PointerEvent),
      )
    }
  }
  const handleKeyUp = (): void => {
    // The click a native button makes from Space comes right after keyup.
    setTimeout(() => {
      isSelectionKeyDown = false
    })
  }
  const handleBlur = (): void => {
    isFocused.value = false
    isSelectionKeyDown = false
  }
  const handlePointerMove = (event: PointerEvent): void => {
    if (event.defaultPrevented) return
    if (disabled.value) {
      content.onItemLeave()
    } else if (event.pointerType !== 'touch') {
      focusElement(event.currentTarget as HTMLElement | null, {
        preventScroll: true,
      })
    }
  }
  const handlePointerLeave = (event: PointerEvent): void => {
    if (event.defaultPrevented) return
    if (event.currentTarget === getActiveElement()) {
      content.onItemLeave()
    }
  }
  const handleKeyDown = (event: KeyboardEvent): void => {
    const isSelectionKey = SELECTION_KEYS.includes(event.key)
    if (isSelectionKey) isSelectionKeyDown = true
    if (event.defaultPrevented) return
    // While a typeahead search is in progress Space extends the search
    // instead of selecting the focused item.
    if (event.key === ' ' && content.searchRef.value !== '') return
    if (isSelectionKey) {
      if (event.key === ' ') event.preventDefault()
      handleSelectCustomEvent(event)
    }
  }

  return (
    <SelectItemContext.Provider value={itemContext}>
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={elementRef}
        role={content.hidden ? undefined : 'option'}
        aria-labelledby={content.hidden ? undefined : textId.value}
        aria-selected={
          content.hidden ? undefined : isSelected.value
        }
        aria-disabled={
          content.hidden ? undefined : disabled.value || undefined
        }
        data-highlighted={isFocused.value ? '' : undefined}
        data-state={isSelected.value ? 'checked' : 'unchecked'}
        data-disabled={disabled.value ? '' : undefined}
        tabIndex={
          content.hidden || disabled.value ? undefined : -1
        }
        onClick={mergeEventHandlers(onClick, handleClick)}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
        onKeyUp={mergeEventHandlers(onKeyUp, handleKeyUp)}
        onPointerDown={mergeEventHandlers(
          onPointerDown,
          handlePointerDown,
        )}
        onPointerUp={mergeEventHandlers(onPointerUp, handlePointerUp)}
        onPointerMove={mergeEventHandlers(
          onPointerMove,
          handlePointerMove,
        )}
        onPointerLeave={mergeEventHandlers(
          onPointerLeave,
          handlePointerLeave,
        )}
        onFocus={mergeEventHandlers(onFocus, () => {
          isFocused.value = true
        })}
        onBlur={mergeEventHandlers(onBlur, handleBlur)}
      >
        {typeof children === 'function'
          ? children({ selected: isSelected.value })
          : children}
      </Primitive>
    </SelectItemContext.Provider>
  )
}
