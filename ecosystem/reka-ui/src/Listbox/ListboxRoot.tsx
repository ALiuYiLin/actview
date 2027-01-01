import {
  computed,
  defineComponent,
  nextTick,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { getActiveElement, isBrowser } from '../internal/dom'
import { getFormInputDescriptors } from '../internal/form'
import { HiddenInput } from '../internal/hiddenInput'
import { mergeEventHandlers, mergeRefs } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useControllableState } from '../internal/state'
import {
  createTypeahead,
  getNextTypeaheadMatch,
  isSelectAllShortcut,
} from '../internal/typeahead'
import {
  ListboxRootContext,
  useListboxRootContext,
} from './context'
import type {
  ListboxDirection,
  ListboxItemRecord,
  ListboxOrientation,
  ListboxRootContextValue,
  ListboxSelectionBehavior,
} from './context'
import {
  compareListboxValue,
  findValuesBetween,
  valueComparator,
} from './utils'
import type { ListboxComparator } from './utils'

export interface ListboxRootScope {
  modelValue: any
  highlightSelected: (scroll?: boolean) => void
  highlightFirstItem: () => void
  highlightItem: (value: any, options?: { focus?: boolean }) => void
  clearHighlight: () => void
}

export type ListboxHighlightPayload = {
  ref: HTMLElement
  value: any
}

export interface ListboxRootProps extends PrimitiveProps {
  modelValue?: any
  defaultValue?: any
  multiple?: boolean
  /** Maximum selected values in multiple mode. `0` means unlimited. */
  max?: number
  orientation?: ListboxOrientation
  dir?: ListboxDirection
  disabled?: boolean
  highlightOnHover?: boolean
  loop?: boolean
  selectionBehavior?: ListboxSelectionBehavior
  by?: ListboxComparator
  keepFocusOnValueChange?: boolean
  name?: string
  required?: boolean
  onUpdateModelValue?: (value: any) => void
  onHighlight?: (payload: ListboxHighlightPayload | undefined) => void
  onEntryFocus?: (event: Event) => void
  onLeave?: (event: Event) => void
  onInvalid?: (value: any) => void
  children?: VNodeChildren | ((scope: ListboxRootScope) => any)
}

type FocusIntent = 'prev' | 'next' | 'first' | 'last'

function getFocusIntent(
  event: KeyboardEvent,
  orientation: ListboxOrientation,
  dir: ListboxDirection,
): FocusIntent | undefined {
  const { key } = event
  if (
    orientation === 'vertical' &&
    (key === 'ArrowLeft' || key === 'ArrowRight')
  ) {
    return undefined
  }
  if (
    orientation === 'horizontal' &&
    (key === 'ArrowUp' || key === 'ArrowDown')
  ) {
    return undefined
  }
  const isRtl = dir === 'rtl'
  if (key === 'ArrowLeft') return isRtl ? 'next' : 'prev'
  if (key === 'ArrowRight') return isRtl ? 'prev' : 'next'
  if (key === 'ArrowUp') return 'prev'
  if (key === 'ArrowDown') return 'next'
  if (key === 'Home' || key === 'PageUp') return 'first'
  if (key === 'End' || key === 'PageDown') return 'last'
  return undefined
}

export const ListboxRoot = defineComponent(function ListboxRoot(
  props: ListboxRootProps,
) {
  const multiple = computed(() => props.multiple === true)
  const max = computed(() => props.max ?? 0)
  const orientation = computed<ListboxOrientation>(
    () => props.orientation ?? 'vertical',
  )
  const dir = computed<ListboxDirection>(() => props.dir ?? 'ltr')
  const disabled = computed(() => props.disabled === true)
  const highlightOnHover = computed(() => props.highlightOnHover === true)
  const loop = computed(() => props.loop === true)
  const selectionBehavior = computed<ListboxSelectionBehavior>(
    () => props.selectionBehavior ?? 'toggle',
  )

  const initialDefault =
    props.defaultValue !== undefined
      ? props.defaultValue
      : props.multiple === true
        ? []
        : undefined
  const modelValue = useControllableState<any>({
    value: () => props.modelValue,
    defaultValue: initialDefault,
    onChange: (value) => props.onUpdateModelValue?.(value),
  })

  const rootElement = ref<HTMLElement | null>(null)
  const highlightedElement = ref<HTMLElement | null>(null)
  const previousElement = ref<HTMLElement | null>(null)
  const focusable = ref(true)
  const items = ref<ListboxItemRecord[]>([])
  const isComposing = ref(false)
  const isUserAction = ref(false)
  const firstValue = ref<any>()

  const typeahead = createTypeahead()
  let userActionTimer: ReturnType<typeof setTimeout> | undefined
  let hasHighlightedOnMount = false
  let highlightGeneration = 0

  const markUserAction = (): void => {
    isUserAction.value = true
    if (userActionTimer) clearTimeout(userActionTimer)
    userActionTimer = setTimeout(() => {
      isUserAction.value = false
      userActionTimer = undefined
    }, 1)
  }

  const registerItem = (item: ListboxItemRecord): void => {
    if (!items.value.includes(item)) items.value = [...items.value, item]
  }
  const unregisterItem = (item: ListboxItemRecord): void => {
    items.value = items.value.filter((current) => current !== item)
  }
  const enabledRecords = (): ListboxItemRecord[] =>
    items.value.filter((item) => !item.disabled() && !!item.element())

  const isSelected = (value: any): boolean =>
    valueComparator(modelValue.value, value, props.by)

  const exceedsMax = (values: any[]): boolean => {
    if (!multiple.value || !max.value || values.length <= max.value) {
      return false
    }
    props.onInvalid?.(values[max.value])
    return true
  }

  function onValueChange(value: any): boolean {
    if (props.multiple === true) {
      const modelArray = Array.isArray(modelValue.value)
        ? [...modelValue.value]
        : []
      const index = modelArray.findIndex((entry) =>
        compareListboxValue(entry, value, props.by),
      )
      if (
        selectionBehavior.value === 'toggle' &&
        index === -1 &&
        exceedsMax([...modelArray, value])
      ) {
        return false
      }
      markUserAction()
      if (selectionBehavior.value === 'toggle') {
        if (index === -1) modelArray.push(value)
        else modelArray.splice(index, 1)
        modelValue.value = modelArray
      } else {
        modelValue.value = [value]
        firstValue.value = value
      }
    } else {
      markUserAction()
      if (selectionBehavior.value === 'toggle') {
        if (compareListboxValue(modelValue.value, value, props.by)) {
          modelValue.value = undefined
        } else {
          modelValue.value = value
        }
      } else {
        modelValue.value = value
      }
    }
    return true
  }

  function emitHighlight(element: HTMLElement): void {
    const record = items.value.find((item) => item.element() === element)
    props.onHighlight?.(
      record ? { ref: element, value: record.value() } : undefined,
    )
  }

  function changeHighlight(
    element: HTMLElement,
    scrollIntoView = true,
    focus?: boolean,
  ): void {
    if (!element) return
    highlightedElement.value = element
    if (focus ?? focusable.value) {
      element.focus()
    }
    if (scrollIntoView) {
      if (typeof element.scrollIntoView === 'function') {
        try {
          element.scrollIntoView({ block: 'nearest' })
        } catch {
          // jsdom and very old engines may not accept the options argument.
        }
      }
    }
    emitHighlight(element)
  }

  function selectItem(element: HTMLElement, value: any): boolean {
    const activeBefore = getActiveElement()
    const accepted = onValueChange(value)
    if (!accepted) {
      changeHighlight(element)
      return false
    }
    // A controlled consumer may move focus while handling the update. Preserve
    // that ownership instead of focusing the item again.
    if (getActiveElement() === activeBefore) {
      changeHighlight(element)
    }
    return true
  }

  function handleMultipleReplace(
    event: KeyboardEvent,
    targetElement: HTMLElement | undefined,
  ): void {
    if (
      selectionBehavior.value !== 'replace' ||
      !multiple.value ||
      !Array.isArray(modelValue.value) ||
      !targetElement
    ) {
      return
    }
    const isMetaKey = event.altKey || event.ctrlKey || event.metaKey
    if (isMetaKey && !event.shiftKey) return
    if (!event.shiftKey) return
    const collection = enabledRecords()
    let lastValue = collection.find(
      (item) => item.element() === targetElement,
    )?.value()
    if (event.key === 'End') lastValue = collection.at(-1)?.value()
    else if (event.key === 'Home') lastValue = collection[0]?.value()
    if (lastValue === undefined || firstValue.value === undefined) return
    const values = findValuesBetween(
      collection.map((item) => item.value()),
      firstValue.value,
      lastValue,
      props.by,
    )
    if (values.length > 0 && !exceedsMax(values)) {
      modelValue.value = values
    }
  }

  function onKeydownNavigation(event: KeyboardEvent): void {
    const intent = getFocusIntent(event, orientation.value, dir.value)
    if (!intent) return
    let collection = enabledRecords()
      .map((item) => item.element())
      .filter((element): element is HTMLElement => !!element)
    if (highlightedElement.value) {
      if (intent === 'last') {
        collection = collection.reverse()
      } else if (intent === 'prev' || intent === 'next') {
        if (intent === 'prev') collection = collection.reverse()
        const currentIndex = collection.indexOf(highlightedElement.value)
        const shouldLoop =
          loop.value && currentIndex === collection.length - 1
        collection = shouldLoop
          ? collection.slice(0, 1)
          : collection.slice(currentIndex + 1)
      }
      handleMultipleReplace(event, collection[0])
    }
    if (collection.length > 0) {
      const index =
        !highlightedElement.value && intent === 'prev'
          ? collection.length - 1
          : 0
      changeHighlight(collection[index])
    }
  }

  function onKeydownEnter(event: KeyboardEvent): void {
    const element = highlightedElement.value
    if (!element || !element.isConnected) return
    // Modifier combos (e.g. Ctrl+Enter) bubble so parents can react.
    if (event.ctrlKey || event.metaKey || event.altKey) return
    event.preventDefault()
    event.stopPropagation()
    if (!isComposing.value) element.click()
  }

  function onKeydownTypeAhead(event: KeyboardEvent): void {
    if (!focusable.value) return
    markUserAction()
    const isMetaKey = event.altKey || event.ctrlKey || event.metaKey
    if (isSelectAllShortcut(event) && multiple.value) {
      const collection = enabledRecords()
      const values = collection.map((item) => item.value())
      event.preventDefault()
      if (!exceedsMax([...values])) modelValue.value = [...values]
      const lastItem = collection.at(-1)
      const lastElement = lastItem?.element()
      if (lastElement) changeHighlight(lastElement)
    } else if (!isMetaKey && event.key.length === 1 && event.key !== ' ') {
      const collection = enabledRecords()
      const search = typeahead.push(event.key)
      const current = collection.find(
        (item) => item.element() === highlightedElement.value,
      )
      const match = getNextTypeaheadMatch(
        collection,
        search,
        current,
        (item) => (item.element()?.textContent ?? '').trim(),
      )
      const matchElement = match?.element()
      if (matchElement) changeHighlight(matchElement)
    }
  }

  function onLeave(event: Event): void {
    const element = highlightedElement.value
    if (element?.isConnected) previousElement.value = element
    highlightedElement.value = null
    props.onLeave?.(event)
  }

  function onEnter(event: Event): void {
    const entryFocusEvent =
      typeof CustomEvent !== 'undefined'
        ? new CustomEvent('listbox.entryFocus', {
            bubbles: false,
            cancelable: true,
          })
        : undefined
    if (entryFocusEvent) {
      const currentTarget = (event as any).currentTarget as Element | null
      currentTarget?.dispatchEvent(entryFocusEvent)
      props.onEntryFocus?.(entryFocusEvent)
      if (entryFocusEvent.defaultPrevented) return
    }
    const previous = previousElement.value
    if (previous?.isConnected) {
      changeHighlight(previous)
      return
    }
    const firstElement = enabledRecords()[0]?.element()
    if (firstElement) changeHighlight(firstElement)
  }

  function handleFocusOut(event: FocusEvent): void {
    const target = (event.relatedTarget || event.target) as HTMLElement | null
    nextTick(() => {
      const root = rootElement.value
      if (
        highlightedElement.value &&
        root &&
        !root.contains(target) &&
        !root.contains(getActiveElement())
      ) {
        onLeave(event)
      }
    })
  }

  function highlightFirstItem(): void {
    nextTick(() => {
      const firstElement = enabledRecords()[0]?.element()
      if (firstElement) changeHighlight(firstElement)
    })
  }

  function highlightItem(
    value: any,
    options: { focus?: boolean } = {},
  ): void {
    const focus = options.focus === false ? false : undefined
    const match = items.value.find((item) =>
      compareListboxValue(item.value(), value, props.by),
    )
    const element = match?.element()
    if (element) changeHighlight(element, true, focus)
  }

  async function highlightSelected(scroll = true): Promise<void> {
    if (!isBrowser()) return
    await nextTick()
    const collection = enabledRecords()
    const selected = collection.find((item) => isSelected(item.value()))
    const target =
      selected?.element() ?? collection[0]?.element() ?? null
    if (!target) return
    const focus = scroll ? undefined : false
    changeHighlight(target, scroll, focus)
  }

  function clearHighlight(): void {
    highlightedElement.value = null
  }

  function onCompositionStart(): void {
    isComposing.value = true
  }
  function onCompositionEnd(): void {
    nextTick(() => {
      isComposing.value = false
    })
  }

  watch(
    modelValue,
    () => {
      if (isUserAction.value) return
      const scroll = hasHighlightedOnMount
      hasHighlightedOnMount = true
      const keepFocus =
        scroll &&
        props.keepFocusOnValueChange === true &&
        !rootElement.value?.contains(getActiveElement())
      const generation = props.keepFocusOnValueChange
        ? ++highlightGeneration
        : undefined
      const isStale = (): boolean =>
        generation !== undefined && generation !== highlightGeneration
      nextTick(() => {
        if (isStale() || !isBrowser()) return
        const collection = enabledRecords()
        const selected = collection.find((item) =>
          isSelected(item.value()),
        )
        const target =
          selected?.element() ?? collection[0]?.element() ?? null
        if (!target) return
        const shouldScroll = scroll && !keepFocus
        changeHighlight(
          target,
          shouldScroll,
          shouldScroll ? undefined : false,
        )
      })
    },
    { immediate: true, deep: true },
  )

  onBeforeUnmount(() => {
    if (userActionTimer) clearTimeout(userActionTimer)
    typeahead.reset()
  })

  const context: ListboxRootContextValue = {
    modelValue,
    multiple,
    max,
    orientation,
    dir,
    disabled,
    highlightOnHover,
    loop,
    selectionBehavior,
    by: props.by,
    highlightedElement,
    focusable,
    items,
    registerItem,
    unregisterItem,
    isSelected,
    selectItem,
    changeHighlight,
    onKeydownNavigation,
    onKeydownEnter,
    onKeydownTypeAhead,
    onEnter,
    onLeave,
    onCompositionStart,
    onCompositionEnd,
    highlightFirstItem,
    highlightItem,
    highlightSelected,
    clearHighlight,
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      modelValue: _modelValue,
      defaultValue: _defaultValue,
      multiple: _multiple,
      max: _max,
      orientation: _orientation,
      dir: _dir,
      disabled: _disabled,
      highlightOnHover: _highlightOnHover,
      loop: _loop,
      selectionBehavior: _selectionBehavior,
      by: _by,
      keepFocusOnValueChange: _keepFocusOnValueChange,
      name,
      required,
      onUpdateModelValue: _onUpdateModelValue,
      onHighlight: _onHighlight,
      onEntryFocus: _onEntryFocus,
      onLeave: _onLeave,
      onInvalid: _onInvalid,
      onPointerLeave,
      onFocusOut,
      elementRef: externalElementRef,
      children,
      ...rest
    } = props
    const renderedChildren =
      typeof children === 'function'
        ? children({
            modelValue: modelValue.value,
            highlightSelected,
            highlightFirstItem,
            highlightItem,
            clearHighlight,
          })
        : children
    const inputs: any[] = []
    if (name) {
      for (const descriptor of getFormInputDescriptors(
        name,
        modelValue.value,
      )) {
        inputs.push(
          <HiddenInput
            type="text"
            name={descriptor.name}
            value={descriptor.value}
            disabled={disabled.value}
            required={required === true}
          />,
        )
      }
    }
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={mergeRefs(rootElement, externalElementRef)}
        dir={dir.value}
        data-disabled={disabled.value ? '' : undefined}
        onPointerLeave={mergeEventHandlers(onPointerLeave, onLeave)}
        onFocusOut={mergeEventHandlers(onFocusOut, handleFocusOut)}
      >
        {renderedChildren}
        {inputs}
      </Primitive>
    )
    return createElement(ListboxRootContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'ListboxRoot')

export { useListboxRootContext }
