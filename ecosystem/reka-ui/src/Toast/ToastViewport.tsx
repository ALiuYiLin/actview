import { computed, defineComponent, onBeforeUnmount, onMounted, ref, watch } from 'actview'
import {
  focusElement,
  getActiveElement,
  getTabbableCandidates,
  isBrowser,
} from '../internal/dom'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { VISUALLY_HIDDEN_STYLE } from '../internal/visuallyHidden'
import { injectToastProviderContext } from './context'
import { VIEWPORT_PAUSE, VIEWPORT_RESUME } from './utils'

export interface ToastViewportProps extends PrimitiveProps {
  /**
   * The keys to use as the keyboard shortcut that will move focus to the toast viewport.
   * Every entry must be pressed together: a modifier (`altKey`, `ctrlKey`, `metaKey`,
   * `shiftKey`), a key code (`KeyT`) or a key name (`t`).
   * @defaultValue ['F8']
   */
  hotkey?: string[]
  /**
   * An author-localized label for the toast viewport. The `{hotkey}` placeholder is
   * replaced for you. Alternatively, pass a function to generate the label.
   * @default 'Notifications ({hotkey})'
   */
  label?: string | ((hotkey: string) => string)
}

// The focus proxies must be `position: fixed` (like the upstream VisuallyHidden
// style) so that they sit at the edges of the viewport's tab sequence.
const FOCUS_PROXY_STYLE = VISUALLY_HIDDEN_STYLE.replace('position:absolute', 'position:fixed')

const MODIFIER_KEYS = ['altKey', 'ctrlKey', 'metaKey', 'shiftKey'] as const

function isHotkeyEntryPressed(event: KeyboardEvent, key: string) {
  if ((MODIFIER_KEYS as readonly string[]).includes(key))
    return event[key as typeof MODIFIER_KEYS[number]]
  return event.code === key || event.key === key
}

export const ToastViewport = defineComponent(function ToastViewport(
  props: ToastViewportProps,
) {
  const providerContext = injectToastProviderContext('ToastViewport')
  const hasToasts = computed(() => providerContext.toastCount.value > 0)
  const viewportElement = ref<HTMLElement | null>(null)
  const headFocusProxyRef = ref<HTMLElement | null>(null)
  const tailFocusProxyRef = ref<HTMLElement | null>(null)
  const windowBlurred = ref(false)
  // Collapse only once closing toasts have finished animating, so the stack does not
  // shift under the pointer while a toast is dismissed.
  const pendingPointerLeave = ref(false)
  // A press on a toast only has to hold the pause itself when hover pause is off,
  // so a toast is not closed in the middle of a press or swipe.
  let isPressed = false

  const hotkeyMessage = computed(() => (props.hotkey ?? ['F8']).join('+').replace(/Key/g, '').replace(/Digit/g, ''))

  const resolvedLabel = computed(() => {
    const hotkey = hotkeyMessage.value
    if (props.label === undefined)
      return `Notifications (${hotkey})`
    return typeof props.label === 'string'
      ? props.label.replace('{hotkey}', hotkey)
      : props.label(hotkey)
  })

  watch(
    viewportElement,
    (element, _old, onCleanup) => {
      if (!element) return
      providerContext.onViewportChange(element)
      onCleanup(() => {
        if (providerContext.viewport.value === element)
          providerContext.onViewportChange(undefined)
      })
    },
    { immediate: true, flush: 'post' },
  )

  // Focus inside the viewport and a press on a toast always pause. Hover and
  // window blur pause unless turned off.
  function shouldPause() {
    const { focused, hovering, disableHoverPause, disableWindowBlurPause } = providerContext
    return focused.value
      || isPressed
      || (!disableHoverPause.value && hovering.value && !pendingPointerLeave.value)
      || (!disableWindowBlurPause.value && windowBlurred.value)
  }

  function pause(viewport: HTMLElement | undefined) {
    if (!viewport) return
    if (!providerContext.isClosePausedRef.value) {
      viewport.dispatchEvent(new CustomEvent(VIEWPORT_PAUSE))
      providerContext.isClosePausedRef.value = true
    }
  }

  function releasePause(viewport: HTMLElement | undefined) {
    if (!viewport) return
    if (providerContext.isClosePausedRef.value) {
      viewport.dispatchEvent(new CustomEvent(VIEWPORT_RESUME))
      providerContext.isClosePausedRef.value = false
    }
  }

  // A window that never had focus has not sent a `blur` either. This mirrors the
  // upstream guard: while the window is blurred the pause is kept for the next toast.
  function isPausedByWindowBlur() {
    if (providerContext.disableWindowBlurPause.value)
      return false
    if (windowBlurred.value)
      return true
    return typeof document !== 'undefined' && !document.hasFocus()
  }

  watch(hasToasts, (value) => {
    if (!value) {
      providerContext.hovering.value = false
      providerContext.focused.value = false
      pendingPointerLeave.value = false
    }
  })

  watch([pendingPointerLeave, providerContext.closingCount], ([pending, closingCount]) => {
    if (pending && closingCount === 0) {
      providerContext.hovering.value = false
      pendingPointerLeave.value = false
    }
  })

  function getSortedTabbableCandidates(tabbingDirection: 'forwards' | 'backwards') {
    const element = viewportElement.value
    if (!element) return []
    const toastItems = Array.from(element.querySelectorAll<HTMLElement>('[data-swipe-direction]'))
    const tabbableCandidates = toastItems.map((toastNode) => {
      const toastTabbableCandidates = [toastNode, ...getTabbableCandidates(toastNode)]
      return tabbingDirection === 'forwards'
        ? toastTabbableCandidates
        : toastTabbableCandidates.reverse()
    })
    return (
      tabbingDirection === 'forwards' ? tabbableCandidates.reverse() : tabbableCandidates
    ).flat()
  }

  function focusFirstCandidate(candidates: HTMLElement[]): boolean {
    for (const candidate of candidates) {
      if (!candidate.isConnected) continue
      if (candidate.closest('[inert]')) continue
      focusElement(candidate)
      return true
    }
    return false
  }

  function focusFromOutsideViewport(direction: 'forwards' | 'backwards') {
    focusFirstCandidate(getSortedTabbableCandidates(direction))
  }

  // We programmatically manage tabbing as we are unable to influence the source
  // order with portals. This reverses the tab order so it runs newest to oldest.
  function handleViewportKeyDown(event: KeyboardEvent) {
    const isMetaKey = event.altKey || event.ctrlKey || event.metaKey
    const isTabKey = event.key === 'Tab' && !isMetaKey
    if (!isTabKey) return
    const element = viewportElement.value
    if (!element) return

    const focusedElement = getActiveElement()
    const isTabbingBackwards = event.shiftKey
    const targetIsViewport = event.target === element

    // If we're back tabbing after jumping to the viewport then simply proxy
    // focus out to the preceding document.
    if (targetIsViewport && isTabbingBackwards) {
      headFocusProxyRef.value?.focus()
      return
    }

    const tabbingDirection = isTabbingBackwards ? 'backwards' : 'forwards'
    const sortedCandidates = getSortedTabbableCandidates(tabbingDirection)
    const index = sortedCandidates.indexOf(focusedElement as HTMLElement)
    const nextCandidates = index === -1 ? sortedCandidates : sortedCandidates.slice(index + 1)
    if (focusFirstCandidate(nextCandidates)) {
      event.preventDefault()
    }
    else {
      // At the edges proxy to the corresponding exit point and let the browser
      // handle Tab / Shift+Tab and move focus to the next valid element.
      if (isTabbingBackwards)
        headFocusProxyRef.value?.focus()
      else
        tailFocusProxyRef.value?.focus()
    }
  }

  watch(
    [viewportElement, hasToasts],
    ([element, value], _old, onCleanup) => {
      if (!element || !value) return

      const handleFocusIn = () => {
        providerContext.focused.value = true
        pause(element)
      }

      const handleFocusOut = (event: FocusEvent) => {
        const related = event.relatedTarget as Node | null
        if (related && element.contains(related)) return
        providerContext.focused.value = false
        if (!shouldPause()) releasePause(element)
      }

      const handlePointerMove = () => {
        pendingPointerLeave.value = false
        providerContext.hovering.value = true
        if (!providerContext.disableHoverPause.value) pause(element)
      }

      const handlePointerLeave = () => {
        pendingPointerLeave.value = true
        if (!shouldPause()) releasePause(element)
      }

      const handlePointerDown = () => {
        if (providerContext.disableHoverPause.value) {
          isPressed = true
          pause(element)
        }
      }

      const handlePointerUp = () => {
        if (isPressed) {
          isPressed = false
          if (!shouldPause()) releasePause(element)
        }
      }

      const handleWindowBlur = () => {
        windowBlurred.value = true
        if (!providerContext.disableWindowBlurPause.value) pause(element)
      }

      element.addEventListener('focusin', handleFocusIn)
      element.addEventListener('focusout', handleFocusOut)
      element.addEventListener('pointermove', handlePointerMove)
      element.addEventListener('pointerleave', handlePointerLeave)
      element.addEventListener('keydown', handleViewportKeyDown)
      element.addEventListener('pointerdown', handlePointerDown)
      window.addEventListener('pointerup', handlePointerUp)
      window.addEventListener('pointercancel', handlePointerUp)
      window.addEventListener('blur', handleWindowBlur)

      onCleanup(() => {
        element.removeEventListener('focusin', handleFocusIn)
        element.removeEventListener('focusout', handleFocusOut)
        element.removeEventListener('pointermove', handlePointerMove)
        element.removeEventListener('pointerleave', handlePointerLeave)
        element.removeEventListener('keydown', handleViewportKeyDown)
        element.removeEventListener('pointerdown', handlePointerDown)
        window.removeEventListener('pointerup', handlePointerUp)
        window.removeEventListener('pointercancel', handlePointerUp)
        window.removeEventListener('blur', handleWindowBlur)
        isPressed = false
        if (!isPausedByWindowBlur())
          releasePause(element)
      })
    },
    { immediate: true, flush: 'post' },
  )

  // Applies an option that changes in the middle of an interaction.
  watch(
    [providerContext.disableHoverPause, providerContext.disableWindowBlurPause],
    () => {
      const element = viewportElement.value
      if (!element || !hasToasts.value) return
      if (shouldPause())
        pause(element)
      else
        releasePause(element)
    },
  )

  // The window gets its focus back before the element that had it, and the focus
  // of that element can come in a later task. Release the pause only when nothing
  // else holds it.
  function handleWindowFocus() {
    windowBlurred.value = false
    const element = viewportElement.value
    if (hasToasts.value && element)
      providerContext.focused.value = element.contains(getActiveElement())
    if (element && !shouldPause())
      releasePause(element)
  }

  function handleHotkey(event: KeyboardEvent) {
    const hotkey = props.hotkey ?? ['F8']
    if (hotkey.length !== 0 && hotkey.every(key => isHotkeyEntryPressed(event, key)))
      viewportElement.value?.focus()
  }

  onMounted(() => {
    if (!isBrowser()) return
    window.addEventListener('focus', handleWindowFocus)
    window.addEventListener('keydown', handleHotkey)
  })

  onBeforeUnmount(() => {
    if (!isBrowser()) return
    window.removeEventListener('focus', handleWindowFocus)
    window.removeEventListener('keydown', handleHotkey)
  })

  return () => {
    const {
      as = 'ol',
      asChild = false,
      hotkey: _hotkey,
      label: _label,
      children,
      style,
      ...rest
    } = props

    const headProxy = hasToasts.value
      ? (
          <span
            ref={headFocusProxyRef}
            tabIndex={0}
            style={FOCUS_PROXY_STYLE}
            onFocus={(event: FocusEvent) => {
              const previous = event.relatedTarget as HTMLElement | null
              const isFocusFromOutsideViewport = !viewportElement.value?.contains(previous)
              if (isFocusFromOutsideViewport)
                focusFromOutsideViewport('forwards')
            }}
          />
        )
      : null

    const tailProxy = hasToasts.value
      ? (
          <span
            ref={tailFocusProxyRef}
            tabIndex={0}
            style={FOCUS_PROXY_STYLE}
            onFocus={(event: FocusEvent) => {
              const previous = event.relatedTarget as HTMLElement | null
              const isFocusFromOutsideViewport = !viewportElement.value?.contains(previous)
              if (isFocusFromOutsideViewport)
                focusFromOutsideViewport('backwards')
            }}
          />
        )
      : null

    return (
      <div
        role="region"
        aria-label={resolvedLabel.value}
        tabIndex={-1}
        style={{ pointerEvents: hasToasts.value ? undefined : 'none' }}
      >
        {headProxy}
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          elementRef={viewportElement}
          tabIndex={-1}
          data-expanded={providerContext.expanded.value ? '' : undefined}
          style={mergeStyle(style, {
            '--reka-toast-frontmost-height': providerContext.frontmostHeight.value
              ? `${providerContext.frontmostHeight.value}px`
              : undefined,
          })}
        >
          {children}
        </Primitive>
        {tailProxy}
      </div>
    )
  }
}, 'ToastViewport')
