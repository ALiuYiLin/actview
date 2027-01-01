import { computed, ref, watch } from 'actview'
import { usePresence } from '../internal/presence'
import { useControllableState } from '../internal/state'
import { injectToastProviderContext } from './context'
import ToastRootImpl from './ToastRootImpl'
import type { ToastRootImplProps } from './ToastRootImpl'
import type { SwipeEvent } from './utils'

export interface ToastRootProps extends Omit<ToastRootImplProps, 'onRequestClose'> {
  /** The open state of the toast when it is initially rendered. Use when you do not need to control its open state. */
  defaultOpen?: boolean
  /**
   * Used to force mounting when more control is needed. Useful when
   * controlling animation with animation libraries.
   */
  forceMount?: boolean
  /** Called with the next requested open state when the toast opens or closes. */
  onOpenChange?: (open: boolean) => void
}

export type ToastRootScope = {
  /** Current open state */
  open: boolean
  /** Remaining time (in ms) */
  readonly remaining: number
  /** Total time the toast will remain visible for (in ms) */
  duration: number
}

/**
 * Payloads of the upstream Vue emits. ActView has no `emits` mechanism, so every
 * entry is exposed as a callback prop (`escapeKeyDown` -> `onEscapeKeyDown`,
 * `update:open` -> `onOpenChange`). This type is kept for API parity/documentation.
 */
export interface ToastRootEmits {
  'update:open': [value: boolean]
  escapeKeyDown: [event: KeyboardEvent]
  pause: []
  resume: []
  swipeStart: [event: SwipeEvent]
  swipeMove: [event: SwipeEvent]
  swipeCancel: [event: SwipeEvent]
  swipeEnd: [event: SwipeEvent]
}

export function ToastRoot(props: ToastRootProps) {
  const {
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    forceMount: _forceMount,
    onSwipeStart,
    onSwipeMove,
    onSwipeCancel,
    onSwipeEnd,
    ...rest
  } = props
  const providerContext = injectToastProviderContext('ToastRoot')

  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? true,
    onChange: value => props.onOpenChange?.(value),
  })

  const isOpen = computed(() => props.toast ? props.toast.open : open.value)
  const resolvedType = computed<'foreground' | 'background'>(
    () => props.toast?.type ?? props.type ?? 'foreground',
  )
  const resolvedDuration = computed(() => props.toast?.status === 'loading'
    ? Number.POSITIVE_INFINITY
    : props.toast?.duration ?? props.duration)

  const element = ref<Element | null>(null)
  const presence = usePresence(
    () => props.forceMount === true || isOpen.value,
    element,
  )

  function close() {
    if (props.toast) {
      providerContext.toastStore.close(props.toast.id)
      props.onOpenChange?.(false)
    }
    else {
      open.value = false
    }
  }

  // A managed toast leaves the list once it is closed and its exit animation has
  // unmounted the content (or it closed before the content ever mounted).
  watch(
    [() => props.toast, presence.mounted],
    ([toast, mounted]) => {
      if (toast && !toast.open && !mounted)
        providerContext.toastStore.remove(toast.id)
    },
    { immediate: true },
  )

  return (
    <>
      {!presence.mounted.value
        ? null
        : (
            <ToastRootImpl
              {...rest}
              open={isOpen.value}
              type={resolvedType.value}
              duration={resolvedDuration.value}
              elementRef={element}
              onRequestClose={close}
              onSwipeStart={(event: SwipeEvent) => {
                onSwipeStart?.(event)
                if (!event.defaultPrevented)
                  (event.currentTarget as HTMLElement).setAttribute('data-swipe', 'start')
              }}
              onSwipeMove={(event: SwipeEvent) => {
                onSwipeMove?.(event)
                if (!event.defaultPrevented) {
                  const { x, y } = event.detail.delta
                  const target = event.currentTarget as HTMLElement
                  target.setAttribute('data-swipe', 'move')
                  target.style.setProperty('--reka-toast-swipe-move-x', `${x}px`)
                  target.style.setProperty('--reka-toast-swipe-move-y', `${y}px`)
                }
              }}
              onSwipeCancel={(event: SwipeEvent) => {
                onSwipeCancel?.(event)
                if (!event.defaultPrevented) {
                  const target = event.currentTarget as HTMLElement
                  target.setAttribute('data-swipe', 'cancel')
                  target.style.removeProperty('--reka-toast-swipe-move-x')
                  target.style.removeProperty('--reka-toast-swipe-move-y')
                  target.style.removeProperty('--reka-toast-swipe-end-x')
                  target.style.removeProperty('--reka-toast-swipe-end-y')
                }
              }}
              onSwipeEnd={(event: SwipeEvent) => {
                onSwipeEnd?.(event)
                if (!event.defaultPrevented) {
                  const { x, y } = event.detail.delta
                  const target = event.currentTarget as HTMLElement
                  target.setAttribute('data-swipe', 'end')
                  target.style.removeProperty('--reka-toast-swipe-move-x')
                  target.style.removeProperty('--reka-toast-swipe-move-y')
                  target.style.setProperty('--reka-toast-swipe-end-x', `${x}px`)
                  target.style.setProperty('--reka-toast-swipe-end-y', `${y}px`)
                  close()
                }
              }}
            />
          )}
    </>
  )
}

export default ToastRoot
