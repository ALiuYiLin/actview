import {
  computed,
  defineComponent,
  ref,
  watch,
} from 'actview'
import { mergeStyle } from '../internal/merge'
import { useFocusScope } from '../internal/focusScope'
import { useDismissableLayer } from '../internal/dismissableLayer'
import { hideOthers } from '../internal/hideOthers'
import { acquireBodyScrollLock } from '../internal/layers'
import { usePresence } from '../internal/presence'
import { PopperContent, usePopperContext } from '../internal/popper'
import type { PopperContentProps } from '../internal/popper'
import { containsTarget } from '../internal/dom'
import { usePopoverContext } from './context'

export interface PopoverContentProps
  extends Omit<
    PopperContentProps,
    'present' | 'onPlaced' | 'contentElementRef' | 'role'
  > {
  forceMount?: boolean
  /** Lock outside pointer interactions. Defaults to the Root modal state. */
  disableOutsidePointerEvents?: boolean
  onOpenAutoFocus?: (event: Event) => void
  onCloseAutoFocus?: (event: Event) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: PointerEvent) => void
  onFocusOutside?: (event: FocusEvent) => void
  onInteractOutside?: (event: PointerEvent | FocusEvent) => void
}

export const PopoverContent = defineComponent(function PopoverContent(
  props: PopoverContentProps,
) {
  const root = usePopoverContext('PopoverContent')
  const popper = usePopperContext('PopoverContent')
  const contentElement = ref<HTMLElement | null>(null)
  const interactedOutside = ref(false)
  const resolvedId = computed(() => props.id ?? root.generatedContentId)
  const presence = usePresence(() => root.open.value, contentElement)

  watch(
    () => root.open.value,
    (open) => {
      if (open) interactedOutside.value = false
    },
  )
  watch(
    resolvedId,
    (id) => {
      root.contentId.value = id
    },
    { immediate: true, flush: 'sync' },
  )

  const isWithinTriggerOrAnchor = (target: EventTarget | null): boolean => {
    if (!target) return false
    if (containsTarget(root.triggerElement.value, target)) return true
    const anchor = popper.anchor.value
    return (
      typeof Element !== 'undefined' &&
      anchor instanceof Element &&
      anchor.contains(target as Node)
    )
  }

  const pointerBlocked = computed(
    () =>
      root.modal.value ||
      props.disableOutsidePointerEvents === true,
  )

  const dismissable = useDismissableLayer({
    element: contentElement,
    present: () => root.open.value,
    disableOutsidePointerEvents: () => pointerBlocked.value,
    trackFocusOutside: () => true,
    isPointerDownIgnored: (event) =>
      isWithinTriggerOrAnchor(event.target),
    isFocusOutsideIgnored: (event) =>
      isWithinTriggerOrAnchor(event.target),
    onEscapeKeyDown: (event) => {
      props.onEscapeKeyDown?.(event)
    },
    onPointerDownOutside: (event) => {
      props.onPointerDownOutside?.(event)
    },
    onFocusOutside: (event) => {
      props.onFocusOutside?.(event)
      if (root.modal.value) event.preventDefault()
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
    trapped: () => root.modal.value,
    loop: () => true,
    isTop: dismissable.isTop,
    autoFocus: () => true,
    restoreFocus: () => true,
    restoreFocusTarget: () => root.triggerElement.value,
    onMountAutoFocus: (event) => {
      props.onOpenAutoFocus?.(event)
    },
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

  // Modal Popover follows Dialog's accessibility behavior: it hides the rest
  // of the page from assistive technology and locks page scrolling while open.
  watch(
    [() => root.open.value, contentElement, () => root.modal.value],
    ([isOpen, element, modal], _old, onCleanup) => {
      if (!isOpen || !element || !modal) return
      const releases: Array<() => void> = []
      releases.push(acquireBodyScrollLock(element.ownerDocument))
      onCleanup(() => {
        for (const release of releases.reverse()) release()
      })
      const restoreAria = hideOthers(element)
      onCleanup(restoreAria)
    },
    { immediate: true, flush: 'post' },
  )

  return () => {
    const shouldRender =
      props.forceMount ||
      !root.unmountOnHide.value ||
      presence.mounted.value
    if (!shouldRender) return null
    const visible =
      props.forceMount ||
      root.open.value ||
      presence.leaving.value
    const {
      forceMount: _forceMount,
      disableOutsidePointerEvents: _disableOutsidePointerEvents,
      onOpenAutoFocus: _onOpenAutoFocus,
      onCloseAutoFocus: _onCloseAutoFocus,
      onEscapeKeyDown: _onEscapeKeyDown,
      onPointerDownOutside: _onPointerDownOutside,
      onFocusOutside: _onFocusOutside,
      onInteractOutside: _onInteractOutside,
      id: _id,
      style,
      tabIndex,
      children,
      ...rest
    } = props

    const popoverStyle = mergeStyle(style, {
      '--reka-popover-content-transform-origin':
        'var(--reka-popper-transform-origin)',
      '--reka-popover-content-available-width':
        'var(--reka-popper-available-width)',
      '--reka-popover-content-available-height':
        'var(--reka-popper-available-height)',
      '--reka-popover-trigger-width': 'var(--reka-popper-anchor-width)',
      '--reka-popover-trigger-height': 'var(--reka-popper-anchor-height)',
      pointerEvents:
        pointerBlocked.value && root.open.value ? 'auto' : undefined,
    })

    return (
      <PopperContent
        {...rest}
        contentElementRef={contentElement}
        present={props.forceMount || root.open.value}
        id={resolvedId.value}
        role="dialog"
        aria-modal={root.modal.value ? true : undefined}
        aria-labelledby={root.triggerId.value}
        data-state={root.open.value ? 'open' : 'closed'}
        tabIndex={tabIndex ?? -1}
        hidden={!visible}
        style={popoverStyle}
      >
        {children}
      </PopperContent>
    )
  }
}, 'PopoverContent')
