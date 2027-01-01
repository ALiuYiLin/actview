import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'actview'
import {
  containsTarget,
  createCancelableEvent,
  focusElement,
  focusFirst,
  getActiveElement,
} from '../internal/dom'
import { useDismissableLayer } from '../internal/dismissableLayer'
import { useFocusScope } from '../internal/focusScope'
import { hideOthers } from '../internal/hideOthers'
import {
  acquireBodyPointerEventsLock,
  acquireBodyScrollLock,
} from '../internal/layers'
import { mergeStyle } from '../internal/merge'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useDialogContext } from './context'

export interface DialogContentProps extends PrimitiveProps {
  /** Content role. AlertDialog overrides this to `alertdialog`. */
  role?: string
  /** Keep the content mounted (and consumer-controlled visibility) when closed. */
  forceMount?: boolean
  /** Trap Tab and programmatic focus inside the content. Defaults to modal. */
  trapFocus?: boolean
  /** Disable pointer events on the page while open. Defaults to modal. */
  disableOutsidePointerEvents?: boolean
  onOpenAutoFocus?: (event: Event) => void
  onCloseAutoFocus?: (event: Event) => void
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onPointerDownOutside?: (event: PointerEvent) => void
  onInteractOutside?: (event: PointerEvent | FocusEvent) => void
}

export function DialogContent(props: DialogContentProps) {
  const {
    as = 'div',
    asChild = false,
    forceMount: _forceMount,
    trapFocus: _trapFocus,
    disableOutsidePointerEvents: _disableOutsidePointerEvents,
    onOpenAutoFocus: _onOpenAutoFocus,
    onCloseAutoFocus: _onCloseAutoFocus,
    onEscapeKeyDown: _onEscapeKeyDown,
    onPointerDownOutside: _onPointerDownOutside,
    onInteractOutside: _onInteractOutside,
    role = 'dialog',
    elementRef: externalElementRef,
    style,
    tabIndex,
    children,
    ...rest
  } = props
  const context = useDialogContext('DialogContent')
  const contentElement = ref<HTMLElement | null>(null)
  const resolvedId = computed(() => props.id ?? context.generatedContentId)
  const trapFocus = computed(() => props.trapFocus ?? context.modal.value)

  const dismissable = useDismissableLayer({
    element: contentElement,
    present: () => context.open.value,
    onEscapeKeyDown: (event) => {
      props.onEscapeKeyDown?.(event)
    },
    onPointerDownOutside: (event) => {
      props.onPointerDownOutside?.(event)
    },
    onInteractOutside: (event) => {
      props.onInteractOutside?.(event)
    },
    isPointerDownIgnored: (event) => {
      if (context.modal.value && event.button === 2) return true
      return containsTarget(context.triggerElement.value, event.target)
    },
    onDismiss: (reason) => {
      context.close(reason === 'escape' ? 'escape' : 'outside')
    },
  })

  useFocusScope({
    element: contentElement,
    present: () => context.open.value,
    trapped: () => trapFocus.value,
    loop: () => trapFocus.value,
    isTop: dismissable.isTop,
    // DialogContent keeps its existing close-reason-aware auto focus/restore
    // path, while sharing the focus trap and Tab wrapping implementation.
    autoFocus: () => false,
    restoreFocus: () => false,
  })

  watch(
    resolvedId,
    (id) => {
      context.contentId.value = id
    },
    { immediate: true, flush: 'sync' },
  )
  watch(
    contentElement,
    (element) => {
      context.contentElement.value = element as HTMLElement | null
    },
    { immediate: true, flush: 'sync' },
  )
  onBeforeUnmount(() => {
    context.contentId.value = context.generatedContentId
    context.contentElement.value = null
  })

  const presence = usePresence(
    () => context.open.value,
    contentElement,
    () => handleExitComplete(),
  )
  const shouldRender = computed(
    () =>
      props.forceMount ||
      !context.unmountOnHide.value ||
      presence.mounted.value,
  )
  const visible = computed(
    () =>
      !!props.forceMount ||
      context.open.value ||
      presence.leaving.value,
  )
  const contentStyle = computed(() => {
    const modalBlocking =
      context.modal.value &&
      (context.open.value || presence.leaving.value) &&
      (props.disableOutsidePointerEvents ?? true)
    return mergeStyle(
      style,
      modalBlocking ? { pointerEvents: 'auto' } : undefined,
    )
  })

  function queueAutoFocus(): void {
    nextTick(() => {
      if (!context.open.value) return
      const element = contentElement.value
      if (!element) return
      const event = createCancelableEvent('dialog.openAutoFocus')
      props.onOpenAutoFocus?.(event)
      if (event.defaultPrevented) return
      focusFirst(element)
    })
  }

  function handleExitComplete(): void {
    if (context.open.value) return
    const element = contentElement.value
    if (!element) return
    const event = createCancelableEvent('dialog.closeAutoFocus')
    props.onCloseAutoFocus?.(event)
    if (event.defaultPrevented) return

    const reason = context.closeReason.value
    if (reason === 'outside' && !context.modal.value) return
    const doc = element.ownerDocument
    const target =
      [context.previouslyFocused.value, context.triggerElement.value].find(
        (candidate) => candidate?.isConnected,
      ) ?? null

    const restoreFocus = (): void => {
      if (context.open.value) return
      const active = getActiveElement(doc)
      const shouldRestore =
        active == null ||
        active === doc.body ||
        active === target ||
        element.contains(active) ||
        active === context.previouslyFocused.value
      if (!shouldRestore) return
      focusElement(target)
    }

    if (reason === 'outside') {
      // Pointerdown dismisses the layer before the browser runs the
      // mousedown default action that focuses the clicked page. Restoring focus
      // in the same task would therefore be undone immediately. Wait for the
      // next frame, when the pointer sequence has settled, then check again
      // that focus was not deliberately taken by something else.
      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(restoreFocus)
      } else {
        setTimeout(restoreFocus, 0)
      }
      return
    }
    restoreFocus()
  }

  onMounted(() => {
    if (context.open.value) queueAutoFocus()
  })
  watch(
    () => context.open.value,
    (isOpen, wasOpen) => {
      if (isOpen && !wasOpen) queueAutoFocus()
    },
  )

  // Body/assistive-tech modal behavior stays active through a leave animation,
  // then releases exactly once regardless of nested dialog counts.
  watch(
    [
      () => context.open.value,
      () => presence.leaving.value,
      () => context.modal.value,
      contentElement,
      () => props.disableOutsidePointerEvents,
    ],
    ([isOpen, leaving, isModal, element], _old, onCleanup) => {
      if (!element || !isModal || (!isOpen && !leaving)) return
      const doc = element.ownerDocument
      const releases: Array<() => void> = []
      if (props.disableOutsidePointerEvents ?? true) {
        releases.push(acquireBodyPointerEventsLock(doc))
      }
      releases.push(acquireBodyScrollLock(doc))
      onCleanup(() => {
        for (const release of releases.reverse()) release()
      })
      if (isOpen) {
        const restoreAria = hideOthers(element)
        onCleanup(restoreAria)
      }
    },
    { immediate: true, flush: 'post' },
  )

  void externalElementRef

  return (
    <>
      {shouldRender.value ? (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          elementRef={contentElement}
          id={resolvedId.value}
          role={role}
          aria-modal={context.modal.value ? true : undefined}
          aria-labelledby={context.titleId.value}
          aria-describedby={context.descriptionId.value}
          data-state={context.open.value ? 'open' : 'closed'}
          tabIndex={tabIndex ?? -1}
          hidden={!visible.value}
          style={contentStyle.value}
        >
          {children}
        </Primitive>
      ) : null}
    </>
  )
}
