export const TOAST_SWIPE_START = 'toast.swipeStart'
export const TOAST_SWIPE_MOVE = 'toast.swipeMove'
export const TOAST_SWIPE_CANCEL = 'toast.swipeCancel'
export const TOAST_SWIPE_END = 'toast.swipeEnd'

export const VIEWPORT_NAME = 'ToastViewport'
export const VIEWPORT_DEFAULT_HOTKEY = ['F8']
export const VIEWPORT_PAUSE = 'toast.viewportPause'
export const VIEWPORT_RESUME = 'toast.viewportResume'

export type SwipeDirection = 'up' | 'down' | 'left' | 'right'

export type SwipeEvent = { currentTarget: EventTarget & HTMLElement } & Omit<
  CustomEvent<{ originalEvent: PointerEvent; delta: { x: number; y: number } }>,
  'currentTarget'
>

function isElement(node: unknown): node is HTMLElement {
  return typeof HTMLElement !== 'undefined' && node instanceof HTMLElement
}

/**
 * Creates the cancelable event passed to the swipe callbacks. In Vue Reka the
 * event is dispatched on the toast element and listeners may call
 * `preventDefault()`; ActView uses callback props, so the same event object is
 * handed to the callback and `defaultPrevented` is checked afterwards.
 */
export function createSwipeEvent(
  name: string,
  target: HTMLElement,
  originalEvent: PointerEvent,
  delta: { x: number; y: number },
): SwipeEvent {
  const event = new CustomEvent(name, {
    bubbles: false,
    cancelable: true,
    detail: { originalEvent, delta },
  })
  Object.defineProperty(event, 'currentTarget', {
    value: target,
    configurable: true,
  })
  return event as SwipeEvent
}

export function isDeltaInDirection(
  delta: { x: number; y: number },
  direction: SwipeDirection,
  threshold = 0,
) {
  const deltaX = Math.abs(delta.x)
  const deltaY = Math.abs(delta.y)
  const isDeltaX = deltaX > deltaY
  if (direction === 'left' || direction === 'right')
    return isDeltaX && deltaX > threshold
  else return !isDeltaX && deltaY > threshold
}

/**
 * Collects the text that should be announced for a toast. Each entry is a
 * separate chunk, mirroring the upstream implementation; `ToastAnnounce`
 * joins them with whitespace when rendering.
 */
export function getAnnounceTextContent(container: HTMLElement) {
  const textContent: string[] = []
  const childNodes = Array.from(container.childNodes)

  childNodes.forEach((node) => {
    if (
      node.nodeType === node.TEXT_NODE &&
      node.textContent &&
      node.textContent.trim()
    )
      textContent.push(node.textContent.trim())
    if (isElement(node)) {
      const isHidden =
        node.ariaHidden === 'true' ||
        node.hidden ||
        node.style.display === 'none'
      const isExcluded = node.dataset.rekaToastAnnounceExclude === ''

      if (!isHidden) {
        if (isExcluded) {
          const altText = node.dataset.rekaToastAnnounceAlt
          if (altText) textContent.push(altText)
        } else {
          textContent.push(...getAnnounceTextContent(node))
        }
      }
    }
  })
  return textContent
}
