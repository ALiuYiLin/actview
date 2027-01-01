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
import { useDismissableLayer } from '../internal/dismissableLayer'
import { focusElement, getActiveElement } from '../internal/dom'
import { useFocusScope } from '../internal/focusScope'
import { hideOthers } from '../internal/hideOthers'
import { acquireBodyScrollLock } from '../internal/layers'
import { mergeEventHandlers, mergeStyle } from '../internal/merge'
import { usePresence } from '../internal/presence'
import { PopperContent } from '../internal/popper'
import type { PopperContentProps } from '../internal/popper'
import { getNextTypeaheadMatch } from '../internal/typeahead'
import {
  SelectContentContext,
  useSelectRootContext,
} from './context'
import type {
  SelectContentContextValue,
  SelectPosition,
} from './context'
import { CONTENT_MARGIN, valueComparator } from './utils'

export interface SelectContentProps
  extends Omit<
    PopperContentProps,
    'present' | 'onPlaced' | 'contentElementRef' | 'role' | 'children'
  > {
  forceMount?: boolean
  /** `item-aligned` (default) or `popper` positioning. */
  position?: SelectPosition
  bodyLock?: boolean
  loop?: boolean
  disableOutsidePointerEvents?: boolean
  onCloseAutoFocus?: (event: Event) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: PointerEvent) => void
  onFocusOutside?: (event: FocusEvent) => void
  onInteractOutside?: (event: PointerEvent | FocusEvent) => void
  children?: VNodeChildren
}

function wrapArray<T>(array: T[], startIndex: number): T[] {
  return array.map(
    (_, index) => array[(startIndex + index) % array.length],
  )
}

export const SelectContent = defineComponent(function SelectContent(
  props: SelectContentProps,
) {
  const root = useSelectRootContext('SelectContent')
  const contentElement = ref<HTMLElement | null>(null)
  const viewport = ref<HTMLElement | null>(null)
  const selectedItem = ref<HTMLElement | null>(null)
  const selectedItemText = ref<HTMLElement | null>(null)
  const isPositioned = ref(false)
  const searchRef = ref('')
  const interactedOutside = ref(false)
  let searchTimer: ReturnType<typeof setTimeout> | undefined
  let hasFocusedOnce = false

  const position = computed<SelectPosition>(() =>
    props.position === 'popper' ? 'popper' : 'item-aligned',
  )
  const presence = usePresence(
    () => props.forceMount === true || root.open.value,
    contentElement,
  )
  const resolvedId = computed(() => props.id ?? root.contentId.value)
  watch(
    resolvedId,
    (id) => {
      if (props.id) root.contentId.value = id
    },
    { immediate: true, flush: 'sync' },
  )

  const enabledOptions = () =>
    root.options.value.filter(
      (option) => !option.disabled() && !!option.element(),
    )
  const resolveSelectedElement = (): HTMLElement | null => {
    const options = root.options.value
    const selected = options.find((option) =>
      valueComparator(root.modelValue.value, option.value, root.by),
    )
    if (selected?.element()) return selected.element()
    return enabledOptions()[0]?.element() ?? null
  }
  const updateSelectedItem = (): void => {
    selectedItem.value = resolveSelectedElement()
    selectedItemText.value = null
  }
  const focusSelectedItem = (): void => {
    updateSelectedItem()
    const content = contentElement.value
    if (!content) return
    const target =
      selectedItem.value && content.contains(selectedItem.value)
        ? selectedItem.value
        : content
    focusElement(target, { preventScroll: true })
  }

  const pushSearch = (key: string): string => {
    searchRef.value = searchRef.value + key
    if (searchTimer) clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      searchRef.value = ''
      searchTimer = undefined
    }, 1000)
    return searchRef.value
  }

  // Reset per-open state.
  watch(
    () => root.open.value,
    (open) => {
      if (open) interactedOutside.value = false
      isPositioned.value = false
      hasFocusedOnce = false
    },
  )

  // Focus the selected (or first enabled) item once the content is mounted.
  watch(
    [() => root.open.value, contentElement],
    ([open, element]) => {
      if (!open || !element) return
      nextTick(() => {
        if (!root.open.value || hasFocusedOnce) return
        if (!element.isConnected) return
        hasFocusedOnce = true
        focusSelectedItem()
      })
    },
    { immediate: true, flush: 'post' },
  )

  watch(
    root.modelValue,
    () => {
      if (root.open.value) updateSelectedItem()
    },
    { flush: 'post' },
  )

  useDismissableLayer({
    element: contentElement,
    present: () => root.open.value,
    disableOutsidePointerEvents: () =>
      props.disableOutsidePointerEvents !== false,
    trackFocusOutside: () => true,
    onEscapeKeyDown: (event) => {
      props.onEscapeKeyDown?.(event)
    },
    onPointerDownOutside: (event) => {
      props.onPointerDownOutside?.(event)
    },
    onFocusOutside: (event) => {
      props.onFocusOutside?.(event)
      event.preventDefault()
    },
    onInteractOutside: (event) => {
      props.onInteractOutside?.(event)
      if (!event.defaultPrevented) interactedOutside.value = true
    },
    onDismiss: () => {
      root.onOpenChange(false)
    },
  })

  useFocusScope({
    element: contentElement,
    present: () => root.open.value,
    trapped: () => false,
    loop: () => false,
    autoFocus: () => false,
    restoreFocus: () => true,
    restoreFocusTarget: () => root.triggerElement.value,
    onUnmountAutoFocus: (event) => {
      props.onCloseAutoFocus?.(event)
      if (event.defaultPrevented) {
        interactedOutside.value = false
        return
      }
      if (interactedOutside.value) {
        event.preventDefault()
        interactedOutside.value = false
      }
    },
  })

  watch(
    [
      () => root.open.value,
      contentElement,
      () => props.bodyLock !== false,
    ],
    ([open, element, lock], _old, onCleanup) => {
      if (!open || !element || !lock) return
      const release = acquireBodyScrollLock(element.ownerDocument)
      onCleanup(release)
    },
    { immediate: true, flush: 'post' },
  )

  watch(
    [() => root.open.value, contentElement],
    ([open, element], _old, onCleanup) => {
      if (!open || !element) return
      const restore = hideOthers(element)
      onCleanup(restore)
    },
    { immediate: true, flush: 'post' },
  )

  const handlePlaced = (): void => {
    isPositioned.value = true
    if (root.open.value && !hasFocusedOnce) {
      hasFocusedOnce = true
      focusSelectedItem()
    }
  }

  const handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === 'Tab') event.preventDefault()
    if (event.code === 'Space' || event.key === ' ') {
      if (searchRef.value === '') return
      event.preventDefault()
    }
    const isModifierKey = event.ctrlKey || event.altKey || event.metaKey
    if (!isModifierKey && event.key.length === 1) {
      const items = enabledOptions()
      const active = getActiveElement()
      const current = items.find((item) => item.element() === active)
      const search = pushSearch(event.key)
      const match = getNextTypeaheadMatch(
        items,
        search,
        current,
        (item) => item.textContent(),
      )
      const element = match?.element()
      if (element) element.focus()
    }
    if (
      ['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)
    ) {
      const collection = enabledOptions()
        .map((item) => item.element())
        .filter((element): element is HTMLElement => !!element)
      let candidates = [...collection]
      if (['ArrowUp', 'End'].includes(event.key)) candidates.reverse()
      if (['ArrowUp', 'ArrowDown'].includes(event.key)) {
        const currentIndex = candidates.indexOf(
          event.target as HTMLElement,
        )
        candidates = props.loop
          ? wrapArray(candidates, currentIndex + 1)
          : candidates.slice(currentIndex + 1)
      }
      const target = candidates[0]
      if (target) target.focus()
      event.preventDefault()
    }
  }

  onBeforeUnmount(() => {
    if (searchTimer) clearTimeout(searchTimer)
  })

  const contentContext: SelectContentContextValue = {
    content: contentElement,
    viewport,
    onViewportChange: (node) => {
      viewport.value = node
    },
    selectedItem,
    selectedItemText,
    focusSelectedItem,
    onItemLeave: () => {
      contentElement.value?.focus()
    },
    position: position.value,
    isPositioned,
    searchRef,
    hidden: false,
  }

  return () => {
    const present = props.forceMount === true || root.open.value
    const shouldRenderContent = present || presence.mounted.value
    const {
      forceMount: _forceMount,
      position: _position,
      bodyLock: _bodyLock,
      loop: _loop,
      disableOutsidePointerEvents: _disableOutsidePointerEvents,
      onCloseAutoFocus: _onCloseAutoFocus,
      onEscapeKeyDown: _onEscapeKeyDown,
      onPointerDownOutside: _onPointerDownOutside,
      onFocusOutside: _onFocusOutside,
      onInteractOutside: _onInteractOutside,
      style,
      children,
      onKeyDown,
      onContextMenu,
      ...rest
    } = props
    if (!shouldRenderContent) {
      return (
        <div
          style={{ display: 'none' }}
          aria-hidden="true"
          data-reka-select-hidden=""
        >
          {children}
        </div>
      )
    }
    const contentStyle = mergeStyle(style, {
      '--reka-select-content-transform-origin':
        'var(--reka-popper-transform-origin)',
      '--reka-select-content-available-width':
        'var(--reka-popper-available-width)',
      '--reka-select-content-available-height':
        'var(--reka-popper-available-height)',
      '--reka-select-trigger-width': 'var(--reka-popper-anchor-width)',
      '--reka-select-trigger-height': 'var(--reka-popper-anchor-height)',
      display: 'flex',
      flexDirection: 'column',
      outline: 'none',
      boxSizing: 'border-box',
      pointerEvents:
        root.open.value &&
        props.disableOutsidePointerEvents !== false
          ? 'auto'
          : undefined,
    })
    const content = (
      <PopperContent
        {...rest}
        align={props.align ?? 'start'}
        collisionPadding={props.collisionPadding ?? CONTENT_MARGIN}
        contentElementRef={contentElement}
        present={present}
        id={resolvedId.value}
        role="listbox"
        data-state={root.open.value ? 'open' : 'closed'}
        dir={root.dir.value}
        style={contentStyle}
        onKeyDown={mergeEventHandlers(onKeyDown, handleKeyDown)}
        onContextMenu={mergeEventHandlers(
          onContextMenu,
          (event: MouseEvent) => event.preventDefault(),
        )}
        onPlaced={handlePlaced}
      >
        {children}
      </PopperContent>
    )
    return createElement(SelectContentContext.Provider, {
      value: contentContext,
      children: content,
    })
  }
}, 'SelectContent')
