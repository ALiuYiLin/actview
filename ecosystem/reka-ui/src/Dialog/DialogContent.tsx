import {
  computed,
  defineComponent,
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
  getVisibleTabbables,
} from '../internal/dom'
import { hideOthers } from '../internal/hideOthers'
import {
  acquireBodyPointerEventsLock,
  acquireBodyScrollLock,
  registerLayer,
} from '../internal/layers'
import type { ActiveLayer } from '../internal/layers'
import { mergeStyle } from '../internal/merge'
import { usePresence } from '../internal/presence'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useDialogContext } from './context'

export interface DialogContentProps extends PrimitiveProps {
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
  onInteractOutside?: (event: PointerEvent) => void
}

export const DialogContent = defineComponent(function DialogContent(
  props: DialogContentProps,
) {
  const context = useDialogContext('DialogContent')
  const contentElement = ref<HTMLElement | null>(null)
  const layerHandle = ref<ActiveLayer | null>(null)
  const resolvedId = computed(() => props.id ?? context.generatedContentId)
  const trapFocus = computed(() => props.trapFocus ?? context.modal.value)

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

  // The active layer stack is keyed by the actual content element. A layer
  // leaves the stack as soon as it is asked to close, while its DOM may remain
  // for a leave animation; the parent layer then receives Escape again.
  watch(
    [() => context.open.value, contentElement],
    ([isOpen, element], _old, onCleanup) => {
      if (!isOpen || !element) {
        layerHandle.value = null
        return
      }
      const handle = registerLayer(element.ownerDocument)
      layerHandle.value = handle
      onCleanup(() => {
        handle.release()
        if (layerHandle.value === handle) layerHandle.value = null
      })
    },
    { immediate: true, flush: 'post' },
  )

  // Outside pointer dismissal and Escape. Listeners live on the content's
  // owner document so teleported content keeps working; the layer stack makes
  // only the topmost dialog react.
  watch(
    [() => context.open.value, contentElement, layerHandle],
    ([isOpen, element, layer], _old, onCleanup) => {
      if (!isOpen || !element || !layer) return
      const doc = element.ownerDocument

      const onPointerDown = (event: PointerEvent): void => {
        if (!context.open.value || !layer.isTop()) return
        if (context.modal.value && event.button === 2) return
        if (
          containsTarget(element, event.target) ||
          containsTarget(context.triggerElement.value, event.target)
        ) {
          return
        }
        props.onPointerDownOutside?.(event)
        props.onInteractOutside?.(event)
        if (event.defaultPrevented) return
        context.close('outside')
      }
      const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key !== 'Escape' || event.isComposing) return
        if (!context.open.value || !layer.isTop()) return
        props.onEscapeKeyDown?.(event)
        if (event.defaultPrevented) return
        event.preventDefault()
        context.close('escape')
      }

      doc.addEventListener('pointerdown', onPointerDown, true)
      doc.addEventListener('keydown', onKeyDown)
      onCleanup(() => {
        doc.removeEventListener('pointerdown', onPointerDown, true)
        doc.removeEventListener('keydown', onKeyDown)
      })
    },
    { immediate: true, flush: 'post' },
  )

  // Modal focus trap. Focus restoration lives in handleExitComplete so that
  // the trigger receives focus only after leave animations (if any) finish.
  watch(
    [() => context.open.value, contentElement, layerHandle, trapFocus],
    ([isOpen, element, layer, trapped], _old, onCleanup) => {
      if (!isOpen || !element || !layer || !trapped) return
      const doc = element.ownerDocument
      let lastFocused = getActiveElement(doc) as HTMLElement | null
      if (!lastFocused || !element.contains(lastFocused)) lastFocused = null

      const recoverFocus = (): void => {
        if (!context.open.value || !layer.isTop()) return
        if (lastFocused && element.contains(lastFocused)) {
          focusElement(lastFocused)
          return
        }
        const first = getVisibleTabbables(element)[0]
        focusElement(first ?? element)
      }
      const onFocusIn = (event: FocusEvent): void => {
        if (!layer.isTop()) return
        const target = event.target as Node | null
        if (target && element.contains(target)) {
          lastFocused = target as HTMLElement
          return
        }
        recoverFocus()
      }
      const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key !== 'Tab' || !layer.isTop()) return
        const candidates = getVisibleTabbables(element)
        if (candidates.length === 0) {
          event.preventDefault()
          focusElement(element)
          return
        }
        const first = candidates[0]
        const last = candidates[candidates.length - 1]
        const active = getActiveElement(doc)
        if (event.shiftKey) {
          if (active === first || active === element || !(active && element.contains(active))) {
            event.preventDefault()
            focusElement(last)
          }
        } else if (active === last || !(active && element.contains(active))) {
          event.preventDefault()
          focusElement(first)
        }
      }

      doc.addEventListener('focusin', onFocusIn, true)
      doc.addEventListener('keydown', onKeyDown, true)
      onCleanup(() => {
        doc.removeEventListener('focusin', onFocusIn, true)
        doc.removeEventListener('keydown', onKeyDown, true)
      })
    },
    { immediate: true, flush: 'post' },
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

  return () => {
    const shouldRender =
      props.forceMount ||
      !context.unmountOnHide.value ||
      presence.mounted.value
    if (!shouldRender) return null

    const visible =
      !!props.forceMount ||
      context.open.value ||
      presence.leaving.value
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
      elementRef: externalElementRef,
      style,
      tabIndex,
      children,
      ...rest
    } = props

    const modalBlocking =
      context.modal.value &&
      (context.open.value || presence.leaving.value) &&
      (props.disableOutsidePointerEvents ?? true)
    const contentStyle = mergeStyle(
      style,
      modalBlocking ? { pointerEvents: 'auto' } : undefined,
    )
    void externalElementRef

    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={contentElement}
        id={resolvedId.value}
        role="dialog"
        aria-modal={context.modal.value ? true : undefined}
        aria-labelledby={context.titleId.value}
        aria-describedby={context.descriptionId.value}
        data-state={context.open.value ? 'open' : 'closed'}
        tabIndex={tabIndex ?? -1}
        hidden={!visible}
        style={contentStyle}
      >
        {children}
      </Primitive>
    )
  }
}, 'DialogContent')
