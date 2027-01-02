import { computed, onBeforeUnmount, ref, shallowReactive, watch } from 'actview'
import { isBrowser } from '../internal/dom'
import { ToastProviderContext, useToastProviderContext } from './context'
import type {
  ToastProviderContextValue,
  ToastStackEntry,
  ToastStackState,
} from './context'
import { TOAST_MANAGER_SUBSCRIBE } from './createToastManager'
import type { GlobalToastManager } from './createToastManager'
import { useToastStore } from './useToastStore'
import type { SwipeDirection } from './utils'

export type { ToastStackEntry, ToastStackState }

export interface ToastProviderProps {
  /**
   * An author-localized label for each toast. Used to help screen reader users
   * associate the interruption with a toast.
   * @default 'Notification'
   */
  label?: string
  /**
   * Time in milliseconds that each toast should remain visible for.
   * @defaultValue 5000
   */
  duration?: number
  /**
   * Whether to disable the ability to swipe to close the toast.
   * @defaultValue false
   */
  disableSwipe?: boolean
  /**
   * Direction of pointer swipe that should close the toast.
   * @defaultValue 'right'
   */
  swipeDirection?: SwipeDirection
  /**
   * Distance in pixels that the swipe must pass before a close is triggered.
   * @defaultValue 50
   */
  swipeThreshold?: number
  /**
   * When `true`, toasts keep counting down while the pointer is over the viewport.
   * Keyboard focus inside the viewport and a press or swipe on a toast always pause the toasts.
   * @defaultValue false
   */
  disableHoverPause?: boolean
  /**
   * When `true`, toasts keep counting down while the window is not focused.
   * Keyboard focus inside the viewport still pauses the toasts until the window is focused again.
   * @defaultValue false
   */
  disableWindowBlurPause?: boolean
  /**
   * The maximum number of toasts shown at once. Older toasts beyond the limit get
   * `data-limited` and `inert` rather than being removed, so they can be hidden or animated.
   * No limit is applied when unset.
   */
  limit?: number
  /**
   * A manager created with `createToastManager()`, to add toasts from outside
   * components. Its toasts are listed by `useToastManager()`.
   */
  toastManager?: GlobalToastManager
  children?: any
}

export function ToastProvider(props: ToastProviderProps) {
  const { children } = props
  if (props.label !== undefined && !props.label.trim()) {
    throw new Error(
      'Invalid prop `label` supplied to `ToastProvider`. Expected non-empty `string`.',
    )
  }

  const label = computed(() => props.label ?? 'Notification')
  const duration = computed(() => props.duration ?? 5000)
  const disableSwipe = computed(() => props.disableSwipe === true)
  const swipeDirection = computed<SwipeDirection>(
    () => props.swipeDirection ?? 'right',
  )
  const swipeThreshold = computed(() => props.swipeThreshold ?? 50)
  const disableHoverPause = computed(() => props.disableHoverPause === true)
  const disableWindowBlurPause = computed(
    () => props.disableWindowBlurPause === true,
  )

  const viewport = ref<HTMLElement | undefined>(undefined)
  const toastCount = ref(0)
  const isFocusedToastEscapeKeyDownRef = ref(false)
  const isClosePausedRef = ref(false)
  const toastStore = useToastStore()

  // Subscribe on the client only: a module-level manager outlives SSR requests.
  let unsubscribe: (() => void) | undefined
  function subscribe(manager: GlobalToastManager | undefined): void {
    unsubscribe?.()
    unsubscribe = manager
      ? manager[TOAST_MANAGER_SUBSCRIBE](toastStore.onManagerEvent)
      : undefined
  }
  if (isBrowser()) {
    watch(() => props.toastManager, subscribe, { immediate: true })
  }
  onBeforeUnmount(() => {
    unsubscribe?.()
    unsubscribe = undefined
  })

  const entries = shallowReactive<ToastStackEntry[]>([])
  let seq = 0

  const stack = computed(() => {
    const ordered = [...entries].sort((a, b) => b.seq - a.seq)
    const states = new Map<ToastStackEntry, ToastStackState>()
    let visibleIndex = 0
    let offsetY = 0
    ordered.forEach((entry, index) => {
      const closing = !entry.open
      states.set(entry, {
        index: closing ? index : visibleIndex,
        offsetY,
        limited:
          !closing && props.limit !== undefined && visibleIndex >= props.limit,
      })
      if (!closing) {
        offsetY += entry.height
        visibleIndex++
      }
    })
    return { ordered, states }
  })

  const hovering = ref(false)
  const focused = ref(false)

  const context: ToastProviderContextValue = {
    label,
    duration,
    disableSwipe,
    swipeDirection,
    swipeThreshold,
    disableHoverPause,
    disableWindowBlurPause,
    toastCount,
    viewport,
    onViewportChange(el) {
      viewport.value = el
    },
    onToastAdd() {
      toastCount.value++
    },
    onToastRemove() {
      toastCount.value--
    },
    isFocusedToastEscapeKeyDownRef,
    isClosePausedRef,
    toastStore,
    hovering,
    focused,
    expanded: computed(() => hovering.value || focused.value),
    frontmostHeight: computed(
      () =>
        stack.value.ordered.find((entry) => entry.open)?.height || undefined,
    ),
    closingCount: computed(() => entries.filter((entry) => !entry.open).length),
    registerToast(entry) {
      entry.seq = ++seq
      entries.push(entry)
      return () => {
        const index = entries.indexOf(entry)
        if (index !== -1) entries.splice(index, 1)
      }
    },
    reopenToast(entry) {
      entry.seq = ++seq
    },
    getToastStack(entry) {
      return (
        stack.value.states.get(entry) ?? {
          index: 0,
          offsetY: 0,
          limited: false,
        }
      )
    },
  }

  return (
    <ToastProviderContext.Provider value={context}>
      {children}
    </ToastProviderContext.Provider>
  )
}

export { useToastProviderContext }
