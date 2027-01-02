import {
  computed,
  onBeforeUnmount,
  onMounted,
  reactive,
  ref,
  shallowRef,
  watch,
} from 'actview'
import type { Ref } from 'actview'
import { getActiveElement, isBrowser } from '../internal/dom'
import { mergeEventHandlers, mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { Teleport } from 'actview'
import { ToastAnnounce } from './ToastAnnounce'
import {
  ToastRootContext,
  injectToastProviderContext,
  useToastPositionerContext,
} from './context'
import type { ToastRootContextValue } from './context'
import type { ToastObject } from './createToastManager'
import {
  TOAST_SWIPE_CANCEL,
  TOAST_SWIPE_END,
  TOAST_SWIPE_MOVE,
  TOAST_SWIPE_START,
  VIEWPORT_PAUSE,
  VIEWPORT_RESUME,
  createSwipeEvent,
  getAnnounceTextContent,
  isDeltaInDirection,
} from './utils'
import type { SwipeEvent } from './utils'

export interface ToastRootImplProps extends PrimitiveProps {
  /**
   * Control the sensitivity of the toast for accessibility purposes.
   * For toasts that are the result of a user action, choose `foreground`.
   * Toasts generated from background tasks should use `background`.
   */
  type?: 'foreground' | 'background'
  /** The open state of the toast. */
  open?: boolean
  /**
   * Time in milliseconds that toast should remain visible for. Overrides the value
   * given to `ToastProvider`.
   */
  duration?: number
  /**
   * A toast from `useToastManager()`. Its `open`, `duration`, `type` and `status` drive the toast,
   * and `ToastTitle`, `ToastDescription` and `ToastAction` render its content.
   */
  toast?: ToastObject
  /** @internal Called when the toast asks to close. */
  onRequestClose?: (event?: Event) => void
  /** Event handler called when the escape key is down. It can be prevented by `event.preventDefault()`. */
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  /** Event handler called when the dismiss timer is paused. */
  onPause?: () => void
  /** Event handler called when the dismiss timer is resumed. */
  onResume?: () => void
  /** Event handler called when starting a swipe interaction. */
  onSwipeStart?: (event: SwipeEvent) => void
  /** Event handler called during a swipe interaction. */
  onSwipeMove?: (event: SwipeEvent) => void
  /** Event handler called when a swipe interaction is cancelled. */
  onSwipeCancel?: (event: SwipeEvent) => void
  /** Event handler called at the end of a swipe interaction. */
  onSwipeEnd?: (event: SwipeEvent) => void
}

/**
 * Implementation of the toast. `ToastRoot` wraps this in a presence boundary
 * and translates its events into user callbacks.
 */
export function ToastRootImpl(props: ToastRootImplProps) {
  const {
    as = 'li',
    asChild = false,
    type: _type,
    open,
    duration: _duration,
    toast,
    forceMount: _forceMount,
    elementRef: _elementRef,
    onRequestClose: _onRequestClose,
    onEscapeKeyDown: _onEscapeKeyDown,
    onPause: _onPause,
    onResume: _onResume,
    onSwipeStart: _onSwipeStart,
    onSwipeMove: _onSwipeMove,
    onSwipeCancel: _onSwipeCancel,
    onSwipeEnd: _onSwipeEnd,
    onPointerDown: userOnPointerDown,
    onPointerMove: userOnPointerMove,
    onPointerUp: userOnPointerUp,
    style,
    children,
    ...rest
  } = props
  const type = computed<'foreground' | 'background'>(
    () => props.type ?? 'foreground',
  )
  if (
    props.type &&
    props.type !== 'foreground' &&
    props.type !== 'background'
  ) {
    throw new Error(
      'Invalid prop `type` supplied to `Toast`. Expected `foreground | background`.',
    )
  }

  const providerContext = injectToastProviderContext('Toast')
  const positionerContext = useToastPositionerContext()

  const fallbackElement = ref<Element | null>(null)
  const rootRef: Ref<any> = props.elementRef ?? fallbackElement

  const getElement = (): HTMLElement | null => {
    const value = rootRef.value
    if (typeof HTMLElement !== 'undefined' && value instanceof HTMLElement)
      return value
    return null
  }
  const element = computed<HTMLElement | null>(() => getElement())

  const duration = computed(() =>
    typeof props.duration === 'number'
      ? props.duration
      : providerContext.duration.value,
  )

  let closeTimerStartTime = 0
  let closeTimerRemaining = duration.value
  let closeTimer: number | undefined
  // The countdown changes on every frame, so it reaches the render only when the
  // content of the toast reads `remaining`.
  let remainingTime = duration.value
  let isRemainingTimeRead = false
  const renderedRemainingTime = ref(remainingTime)
  let rafId: number | undefined
  let rafPaused = false

  function scheduleRaf() {
    if (rafId !== undefined || rafPaused) return
    if (typeof requestAnimationFrame !== 'function') return
    rafId = requestAnimationFrame(() => {
      rafId = undefined
      if (rafPaused) return
      const elapsedTime = Date.now() - closeTimerStartTime
      remainingTime = Math.max(closeTimerRemaining - elapsedTime, 0)
      if (isRemainingTimeRead) renderedRemainingTime.value = remainingTime
      scheduleRaf()
    })
  }
  function pauseRaf() {
    rafPaused = true
    if (rafId !== undefined && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = undefined
    }
  }
  function resumeRaf() {
    rafPaused = false
    scheduleRaf()
  }
  if (isBrowser()) scheduleRaf()

  function createSlotProps() {
    // Read here to render the slot again when the countdown changes.
    void renderedRemainingTime.value
    let remaining: number | undefined
    return {
      open: props.open === true,
      duration: duration.value,
      // Does not change once read: comparing it with the slot props of the next render.
      get remaining() {
        isRemainingTimeRead = true
        return (remaining ??= remainingTime)
      },
    }
  }

  function clearCloseTimer() {
    if (closeTimer !== undefined) {
      if (isBrowser()) window.clearTimeout(closeTimer)
      closeTimer = undefined
    }
  }

  function startTimer(nextDuration: number) {
    if (nextDuration <= 0 || nextDuration === Number.POSITIVE_INFINITY) return
    // The watch below runs immediately, so this can execute during SSR.
    if (!isBrowser()) return
    clearCloseTimer()
    closeTimerStartTime = Date.now()
    closeTimer = window.setTimeout(() => {
      closeTimer = undefined
      handleClose()
    }, nextDuration)
  }

  function handleClose(event?: Event) {
    const pointerEvent = event as PointerEvent | undefined
    const isNonPointerEvent = !pointerEvent?.pointerType

    // Focus the viewport when the user closes the toast from the keyboard, so
    // the remaining toasts stay reachable and focus is not lost.
    const current = getElement()
    const active = getActiveElement()
    const isFocusInToast = !!current && !!active && current.contains(active)
    if (isFocusInToast && isNonPointerEvent)
      providerContext.viewport.value?.focus()

    props.onRequestClose?.(event)
  }

  function handlePause() {
    const elapsedTime = Date.now() - closeTimerStartTime
    closeTimerRemaining = Math.max(closeTimerRemaining - elapsedTime, 0)
    clearCloseTimer()
    pauseRaf()
    props.onPause?.()
  }

  function handleResume() {
    // A closed toast must not re-arm its timer, but still balances the earlier pause.
    if (props.open === true) startTimer(closeTimerRemaining)
    resumeRaf()
    props.onResume?.()
  }

  const announceTextContent = shallowRef<string[] | null>(null)
  watch(
    [element, () => props.toast?.updateKey],
    ([el]) => {
      announceTextContent.value = el ? getAnnounceTextContent(el) : null
    },
    { flush: 'post', immediate: true },
  )

  const stackEntry = reactive({ seq: 0, height: 0, open: props.open === true })
  const stack = computed(() => providerContext.getToastStack(stackEntry))

  function measureHeight() {
    const current = getElement()
    if (!current) return
    // Measure the natural height, even when styles collapse the toast to the frontmost height.
    const previousHeight = current.style.height
    current.style.height = 'auto'
    stackEntry.height = current.offsetHeight
    current.style.height = previousHeight
  }

  watch(
    element,
    (current, _old, onCleanup) => {
      if (!current) return
      measureHeight()
      if (typeof ResizeObserver === 'undefined') return
      const observer = new ResizeObserver(measureHeight)
      observer.observe(current)
      onCleanup(() => observer.disconnect())
    },
    { flush: 'post' },
  )
  watch(() => props.toast?.updateKey, measureHeight, { flush: 'post' })

  watch(
    () => props.open === true,
    (open, wasOpen) => {
      stackEntry.open = open
      if (open && !wasOpen) providerContext.reopenToast(stackEntry)
    },
  )

  // An Escape from inside this toast closes it, and it goes no further, so it
  // does not also close the dialog or popover around it. An Escape inside a
  // layer open in the toast, such as a popover without a portal, is that layer's.
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.isComposing) return
    const target = event.target as Element | null
    const layer = target?.closest?.(
      '[data-dismissable-layer], [role="dialog"], [role="alertdialog"]',
    )
    const current = getElement()
    if (layer && current?.contains(layer)) return
    event.stopPropagation()
    props.onEscapeKeyDown?.(event)
    if (!event.defaultPrevented) {
      // The Escape is used up here, so a native `<dialog>` around the toast stays open too.
      event.preventDefault()
      providerContext.isFocusedToastEscapeKeyDownRef.value = true
      handleClose()
    }
  }

  watch(
    element,
    (current, _old, onCleanup) => {
      if (!current) return
      current.addEventListener('keydown', handleKeyDown)
      onCleanup(() => current.removeEventListener('keydown', handleKeyDown))
    },
    { immediate: true, flush: 'post' },
  )

  // The viewport broadcasts pause/resume to every mounted toast. A closed toast
  // still balances the earlier pause but does not re-arm its timer.
  watch(
    () => providerContext.viewport.value,
    (viewport, _old, onCleanup) => {
      if (!viewport) return
      const onPause = () => handlePause()
      const onResume = () => handleResume()
      viewport.addEventListener(VIEWPORT_PAUSE, onPause)
      viewport.addEventListener(VIEWPORT_RESUME, onResume)
      onCleanup(() => {
        viewport.removeEventListener(VIEWPORT_PAUSE, onPause)
        viewport.removeEventListener(VIEWPORT_RESUME, onResume)
      })
    },
    { immediate: true },
  )

  // Start the timer when the toast opens or its duration changes. `open` is in
  // the deps because a closed toast can reopen while its exit animation runs.
  const restartKey = computed(() =>
    props.toast ? providerContext.toastStore.getRestartKey(props.toast.id) : 0,
  )
  watch(
    [() => props.open === true, duration, restartKey],
    () => {
      clearCloseTimer()
      // Reset the timer when the toast is rerendered with a new duration.
      closeTimerRemaining = duration.value
      if (props.open === true && !providerContext.isClosePausedRef.value)
        startTimer(duration.value)
    },
    { immediate: true },
  )

  let unregisterToast: (() => void) | undefined
  onMounted(() => {
    providerContext.onToastAdd()
    unregisterToast = providerContext.registerToast(stackEntry)
    measureHeight()
  })
  onBeforeUnmount(() => {
    // A pending close timer keeps the toast's elements and component instance alive until it fires.
    clearCloseTimer()
    pauseRaf()
    providerContext.onToastRemove()
    unregisterToast?.()
    unregisterToast = undefined
  })

  const rootContextValue: ToastRootContextValue = {
    onClose: handleClose,
    toast: computed(() => props.toast),
  }

  // Swipe gesture state, kept outside the reactivity system; only the DOM events
  // need it and it never reaches the render.
  let pointerStart: { x: number; y: number } | null = null
  let swipeDelta: { x: number; y: number } | null = null

  function handlePointerDown(event: PointerEvent) {
    if (providerContext.disableSwipe.value) return
    if (event.button !== 0) return
    pointerStart = { x: event.clientX, y: event.clientY }
  }

  function handlePointerMove(event: PointerEvent) {
    if (providerContext.disableSwipe.value || !pointerStart) return
    const x = event.clientX - pointerStart.x
    const y = event.clientY - pointerStart.y
    const hasSwipeMoveStarted = Boolean(swipeDelta)
    const isHorizontalSwipe = ['left', 'right'].includes(
      providerContext.swipeDirection.value,
    )
    const clamp = ['left', 'up'].includes(providerContext.swipeDirection.value)
      ? Math.min
      : Math.max
    const clampedX = isHorizontalSwipe ? clamp(0, x) : 0
    const clampedY = !isHorizontalSwipe ? clamp(0, y) : 0
    const moveStartBuffer = event.pointerType === 'touch' ? 10 : 2
    const delta = { x: clampedX, y: clampedY }
    const current = getElement()
    if (hasSwipeMoveStarted) {
      swipeDelta = delta
      if (current) {
        const swipeEvent = createSwipeEvent(
          TOAST_SWIPE_MOVE,
          current,
          event,
          delta,
        )
        props.onSwipeMove?.(swipeEvent)
      }
    } else if (
      isDeltaInDirection(
        delta,
        providerContext.swipeDirection.value,
        moveStartBuffer,
      )
    ) {
      swipeDelta = delta
      if (current) {
        const swipeEvent = createSwipeEvent(
          TOAST_SWIPE_START,
          current,
          event,
          delta,
        )
        props.onSwipeStart?.(swipeEvent)
      }
      const captureTarget = event.target as HTMLElement | null
      if (
        captureTarget &&
        typeof captureTarget.setPointerCapture === 'function'
      ) {
        try {
          captureTarget.setPointerCapture(event.pointerId)
        } catch {
          // Pointer capture is unavailable for this pointer (e.g. synthetic events).
        }
      }
    } else if (Math.abs(x) > moveStartBuffer || Math.abs(y) > moveStartBuffer) {
      // User is swiping in the wrong direction so we disable swipe for this pointer interaction.
      pointerStart = null
    }
  }

  function handlePointerUp(event: PointerEvent) {
    if (providerContext.disableSwipe.value) return
    const delta = swipeDelta
    const target = event.target as HTMLElement | null
    if (
      target &&
      typeof target.hasPointerCapture === 'function' &&
      target.hasPointerCapture(event.pointerId)
    ) {
      try {
        target.releasePointerCapture(event.pointerId)
      } catch {
        // Already released.
      }
    }
    swipeDelta = null
    pointerStart = null
    const current = getElement()
    if (!current || !delta) return
    const eventDetail = isDeltaInDirection(
      delta,
      providerContext.swipeDirection.value,
      providerContext.swipeThreshold.value,
    )
      ? TOAST_SWIPE_END
      : TOAST_SWIPE_CANCEL
    const swipeEvent = createSwipeEvent(eventDetail, current, event, delta)
    if (eventDetail === TOAST_SWIPE_END) props.onSwipeEnd?.(swipeEvent)
    else props.onSwipeCancel?.(swipeEvent)
    // Prevent the click event from triggering on items within the toast when
    // pointer up is part of a swipe gesture.
    current.addEventListener(
      'click',
      (clickEvent) => clickEvent.preventDefault(),
      { once: true },
    )
  }

  const generatedStyle = computed(() => ({
    ...(providerContext.disableSwipe.value
      ? undefined
      : { userSelect: 'none', touchAction: 'none' }),
    '--reka-toast-index': stack.value.index,
    '--reka-toast-offset-y': `${stack.value.offsetY}px`,
    '--reka-toast-height': stackEntry.height
      ? `${stackEntry.height}px`
      : undefined,
  }))

  const announceNode = computed(() => {
    const announce = announceTextContent.value
    if (!announce) return null
    return (
      <ToastAnnounce
        key={props.toast?.updateKey ?? 0}
        role="alert"
        ariaLive={type.value === 'foreground' ? 'assertive' : 'polite'}
      >
        {announce.join(' ')}
      </ToastAnnounce>
    )
  })

  const canRender = computed(
    () => Boolean(providerContext.viewport.value) || Boolean(positionerContext),
  )

  return (
    <ToastRootContext.Provider value={rootContextValue}>
      {announceNode.value}
      {canRender.value ? (
        <Teleport
          to={
            positionerContext ? null : (providerContext.viewport.value ?? null)
          }
        >
          <Primitive
            {...rest}
            as={as}
            asChild={asChild}
            elementRef={rootRef}
            tabIndex={0}
            data-state={props.open === true ? 'open' : 'closed'}
            data-swipe-direction={providerContext.swipeDirection.value}
            data-status={props.toast?.status}
            data-expanded={providerContext.expanded.value ? '' : undefined}
            data-limited={stack.value.limited ? '' : undefined}
            inert={stack.value.limited ? true : undefined}
            style={mergeStyle(style, generatedStyle.value)}
            onPointerDown={mergeEventHandlers(
              userOnPointerDown,
              handlePointerDown,
            )}
            onPointerMove={mergeEventHandlers(
              userOnPointerMove,
              handlePointerMove,
            )}
            onPointerUp={mergeEventHandlers(userOnPointerUp, handlePointerUp)}
          >
            {typeof children === 'function'
              ? children(createSlotProps())
              : children}
          </Primitive>
        </Teleport>
      ) : null}
    </ToastRootContext.Provider>
  )
}

export default ToastRootImpl
