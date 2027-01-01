import { nextTick, onBeforeUnmount, watch } from 'actview'
import type { Ref } from 'actview'
import {
  createCancelableEvent,
  focusElement,
  focusFirst,
  getActiveElement,
  getVisibleTabbables,
} from './dom'

export interface UseFocusScopeOptions {
  element: Ref<HTMLElement | null>
  /** Whether the scope participates in focus handling. */
  present: () => boolean
  /** Wrap Tab at the first and last tabbable element. */
  loop?: () => boolean
  /** Recover focus that moves outside the scope (includes Tab wrapping). */
  trapped?: () => boolean
  /** Only act while this layer is the topmost one. */
  isTop?: () => boolean
  /** Focus the first tabbable element (or the container) when it becomes present. */
  autoFocus?: () => boolean
  /** Restore the previously focused element when the scope closes or unmounts. */
  restoreFocus?: () => boolean
  /** Optional explicit restoration target (for example a Popover trigger). */
  restoreFocusTarget?: () => HTMLElement | null
  onMountAutoFocus?: (event: Event) => void
  onUnmountAutoFocus?: (event: Event) => void
}

interface FocusSession {
  element: HTMLElement
  previous: HTMLElement | null
  generation: number
}

/**
 * Shared focus management for modal dialogs and popovers. It deliberately
 * follows the same tabbable and focus-recovery rules as DialogContent so both
 * the existing Dialog and the batch 3 overlays behave consistently.
 */
export function useFocusScope(options: UseFocusScopeOptions) {
  let session: FocusSession | null = null
  let generation = 0

  const isActive = (): boolean =>
    options.present() &&
    (options.isTop ? options.isTop() : true)

  const finishSession = (): void => {
    const current = session
    if (!current) return
    session = null
    generation++

    const event = createCancelableEvent('focusScope.autoFocusOnUnmount')
    options.onUnmountAutoFocus?.(event)
    if (event.defaultPrevented) return
    if (options.restoreFocus?.() === false) return

    const target =
      options.restoreFocusTarget?.() ?? current.previous
    if (!target || !target.isConnected) return
    // Let the close update settle before returning focus, matching the
    // deferred restoration used by DialogContent for outside dismissals.
    queueMicrotask(() => {
      if (!target.isConnected) return
      focusElement(target, { select: true })
    })
  }

  // Auto focus and restoration are opt-in. DialogContent keeps its own
  // close-reason-aware restoration, while Popover uses this path.
  watch(
    [options.element, options.present],
    ([element, present]) => {
      if (!present) {
        finishSession()
        return
      }
      if (!element) return

      const autoFocus = options.autoFocus?.() ?? true
      const restoreFocus = options.restoreFocus?.() ?? true
      if (!autoFocus && !restoreFocus) return

      if (!session) {
        const active = getActiveElement(element.ownerDocument) as HTMLElement | null
        session = {
          element,
          previous:
            active && active !== element.ownerDocument.body
              ? active
              : null,
          generation: ++generation,
        }
      }
      if (!autoFocus) return

      const current = session
      nextTick(() => {
        if (
          !current ||
          session !== current ||
          current.generation !== generation ||
          !options.present() ||
          !element.isConnected
        ) {
          return
        }
        const doc = element.ownerDocument
        const active = getActiveElement(doc)
        if (active && element.contains(active)) return

        const event = createCancelableEvent('focusScope.autoFocusOnMount')
        options.onMountAutoFocus?.(event)
        if (event.defaultPrevented) return
        focusFirst(element)
      })
    },
    { immediate: true, flush: 'post' },
  )

  onBeforeUnmount(() => {
    finishSession()
  })

  // Trapped focus and Tab wrapping. Programmatic or pointer focus that leaves
  // a trapped scope is recovered to the last focused element (or the first
  // tabbable element), the same contract used by DialogContent.
  watch(
    [options.element, options.present, options.trapped, options.loop],
    ([element, present, trapped, loop], _old, onCleanup) => {
      if (!element || !present || (!trapped && !loop)) return
      const doc = element.ownerDocument
      let lastFocused = getActiveElement(doc) as HTMLElement | null
      if (!lastFocused || !element.contains(lastFocused)) lastFocused = null

      const recoverFocus = (): void => {
        if (!isActive()) return
        if (lastFocused && element.contains(lastFocused)) {
          focusElement(lastFocused)
          return
        }
        const first = getVisibleTabbables(element)[0]
        focusElement(first ?? element)
      }
      const onFocusIn = (event: FocusEvent): void => {
        if (!trapped || !isActive()) return
        const target = event.target as Node | null
        if (target && element.contains(target)) {
          lastFocused = target as HTMLElement
          return
        }
        recoverFocus()
      }
      const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key !== 'Tab' || !isActive()) return
        if (!trapped && !loop) return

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
          if (
            active === first ||
            active === element ||
            !(active && element.contains(active))
          ) {
            event.preventDefault()
            focusElement(last)
          }
        } else if (
          active === last ||
          !(active && element.contains(active))
        ) {
          event.preventDefault()
          focusElement(first)
        }
      }

      doc.addEventListener('keydown', onKeyDown, true)
      if (trapped) doc.addEventListener('focusin', onFocusIn, true)
      onCleanup(() => {
        doc.removeEventListener('keydown', onKeyDown, true)
        doc.removeEventListener('focusin', onFocusIn, true)
      })
    },
    { immediate: true, flush: 'post' },
  )
}
