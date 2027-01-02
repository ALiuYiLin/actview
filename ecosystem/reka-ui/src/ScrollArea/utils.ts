import type { ScrollAreaDirection, ScrollAreaSizes } from './types'

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

// https://github.com/tmcw-up-for-adoption/simple-linear-scale/blob/master/index.js
function linearScale(
  input: readonly [number, number],
  output: readonly [number, number],
) {
  return (value: number) => {
    if (input[0] === input[1] || output[0] === output[1]) return output[0]
    const ratio = (output[1] - output[0]) / (input[1] - input[0])
    return output[0] + ratio * (value - input[0])
  }
}

export function getThumbRatio(
  viewportSize: number,
  contentSize: number,
): number {
  const ratio = viewportSize / contentSize
  return Number.isFinite(ratio) ? ratio : 0
}

export function getThumbSize(sizes: ScrollAreaSizes): number {
  const ratio = getThumbRatio(sizes.viewport, sizes.content)
  const scrollbarPadding =
    sizes.scrollbar.paddingStart + sizes.scrollbar.paddingEnd
  const thumbSize = (sizes.scrollbar.size - scrollbarPadding) * ratio
  // A thumb smaller than this is hard to grab. 18 matches the macOS minimum.
  return Math.max(thumbSize, 18)
}

export function getThumbOffsetFromScroll(
  scrollPos: number,
  sizes: ScrollAreaSizes,
  dir: ScrollAreaDirection = 'ltr',
): number {
  const thumbSizePx = getThumbSize(sizes)
  const scrollbarPadding =
    sizes.scrollbar.paddingStart + sizes.scrollbar.paddingEnd
  const scrollbar = sizes.scrollbar.size - scrollbarPadding
  const maxScrollPos = sizes.content - sizes.viewport
  const maxThumbPos = scrollbar - thumbSizePx
  const scrollClampRange: readonly [number, number] =
    dir === 'ltr' ? [0, maxScrollPos] : [maxScrollPos * -1, 0]
  const scrollWithoutMomentum = clamp(
    scrollPos,
    scrollClampRange[0],
    scrollClampRange[1],
  )
  const interpolate = linearScale([0, maxScrollPos], [0, maxThumbPos])
  return interpolate(scrollWithoutMomentum)
}

export function getScrollPositionFromPointer(
  pointerPos: number,
  pointerOffset: number,
  sizes: ScrollAreaSizes,
  dir: ScrollAreaDirection = 'ltr',
): number {
  const thumbSizePx = getThumbSize(sizes)
  const thumbCenter = thumbSizePx / 2
  const offset = pointerOffset || thumbCenter
  const thumbOffsetFromEnd = thumbSizePx - offset
  const minPointerPos = sizes.scrollbar.paddingStart + offset
  const maxPointerPos =
    sizes.scrollbar.size - sizes.scrollbar.paddingEnd - thumbOffsetFromEnd
  const maxScrollPos = sizes.content - sizes.viewport
  const scrollRange: readonly [number, number] =
    dir === 'ltr' ? [0, maxScrollPos] : [maxScrollPos * -1, 0]
  const interpolate = linearScale(
    [minPointerPos, maxPointerPos],
    scrollRange as [number, number],
  )
  return interpolate(pointerPos)
}

export function isScrollingWithinScrollbarBounds(
  scrollPos: number,
  maxScrollPos: number,
): boolean {
  return scrollPos > 0 && scrollPos < maxScrollPos
}

export function toInt(value?: string | null): number {
  if (!value) return 0
  const parsed = Number.parseInt(value, 10)
  return Number.isNaN(parsed) ? 0 : parsed
}

function now(): number {
  return typeof performance !== 'undefined' &&
    typeof performance.now === 'function'
    ? performance.now()
    : Date.now()
}

/**
 * Watch a scroll container without relying only on native `scroll` events:
 * momentum scrolling can keep moving the viewport after the events stop.
 * `handler` runs once immediately and then on every animation frame until the
 * scroll position has been stable for 100ms.
 */
export function addUnlinkedScrollListener(
  node: HTMLElement,
  handler: () => void = () => {},
): () => void {
  let prevPosition = { left: node.scrollLeft, top: node.scrollTop }
  let lastChangeTime = now()
  let rAF = 0
  const requestFrame =
    typeof window !== 'undefined' &&
    typeof window.requestAnimationFrame === 'function'
      ? (callback: FrameRequestCallback) =>
          window.requestAnimationFrame(callback)
      : undefined
  const cancelFrame =
    typeof window !== 'undefined' &&
    typeof window.cancelAnimationFrame === 'function'
      ? (id: number) => window.cancelAnimationFrame(id)
      : undefined

  function loop() {
    const current = now()
    const position = { left: node.scrollLeft, top: node.scrollTop }
    const isHorizontalScroll = prevPosition.left !== position.left
    const isVerticalScroll = prevPosition.top !== position.top
    if (isHorizontalScroll || isVerticalScroll) {
      lastChangeTime = current
      handler()
    } else if (current - lastChangeTime >= 100) {
      rAF = 0
      return
    }
    prevPosition = position
    rAF = requestFrame ? requestFrame(loop) : 0
  }

  function handleScroll() {
    // Keep the initial update synchronous so the thumb follows a scroll event
    // even in environments without animation frames.
    if (rAF) {
      handler()
      return
    }
    lastChangeTime = now()
    prevPosition = { left: node.scrollLeft, top: node.scrollTop }
    handler()
    if (requestFrame) rAF = requestFrame(loop)
  }

  node.addEventListener('scroll', handleScroll)
  return () => {
    node.removeEventListener('scroll', handleScroll)
    if (rAF) cancelFrame?.(rAF)
  }
}

/**
 * Observe an element for size changes. ResizeObserver is optional: in SSR and
 * in DOM emulators without layout there may be no implementation at all.
 */
export function observeElementResize(
  element: Element | null | undefined,
  callback: () => void,
): () => void {
  if (!element || typeof ResizeObserver === 'undefined') return () => {}
  try {
    const observer = new ResizeObserver(() => callback())
    observer.observe(element)
    return () => {
      try {
        observer.disconnect()
      } catch {
        // A partially implemented observer must not break unmounting.
      }
    }
  } catch {
    return () => {}
  }
}

/** Read a computed padding value without assuming layout APIs exist. */
export function getComputedPadding(
  element: HTMLElement,
  property: 'paddingLeft' | 'paddingRight' | 'paddingTop' | 'paddingBottom',
): number {
  try {
    const view =
      element.ownerDocument?.defaultView ??
      (typeof window !== 'undefined' ? window : undefined)
    if (!view || typeof view.getComputedStyle !== 'function') return 0
    return toInt(view.getComputedStyle(element)[property])
  } catch {
    return 0
  }
}

/** Number getter that tolerates missing/zero layout implementations. */
export function safeNumber(value: number | undefined | null): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}
