import {
  computed,
  defineComponent,
  onBeforeUnmount,
  onDeactivated,
  ref,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { mergeEventHandlers, mergeStyle, setRef } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  ScrollAreaScrollbarVisibleContext,
  useScrollAreaRootContext,
  useScrollAreaScrollbarContext,
} from './context'
import type { ScrollAreaScrollbarVisibleContextValue } from './context'
import type { ScrollAreaSizes } from './types'
import {
  getComputedPadding,
  getScrollPositionFromPointer,
  getThumbOffsetFromScroll,
  getThumbRatio,
  getThumbSize,
  isScrollingWithinScrollbarBounds,
  observeElementResize,
  safeNumber,
} from './utils'

export interface ScrollAreaScrollbarVisibleProps extends PrimitiveProps {
  /** Visibility state exposed by the mode wrapper as `data-state`. */
  'data-state'?: 'visible' | 'hidden'
  children?: VNodeChildren
}

// Two scrollbars can be dragged at once, possibly sharing a body or viewport.
// Reference-count the temporary inline styles so only the last drag restores.
function dragStyle(property: string, value: string) {
  const owners = new WeakMap<
    HTMLElement,
    { count: number, previous: string, priority: string }
  >()
  return (element: HTMLElement) => {
    let state = owners.get(element)
    if (!state) {
      const { style } = element
      state = {
        count: 0,
        previous: style.getPropertyValue(property),
        priority: style.getPropertyPriority(property),
      }
      owners.set(element, state)
      style.setProperty(property, value)
    }
    state.count++
    return () => {
      if (--state.count === 0) {
        element.style.setProperty(property, state.previous, state.priority)
        owners.delete(element)
      }
    }
  }
}

const disableTextSelection = dragStyle('-webkit-user-select', 'none')
const disableSmoothScrolling = dragStyle('scroll-behavior', 'auto')

interface DragState {
  pointerId: number
  element: HTMLElement
  rect: DOMRect
  restoreStyles: () => void
}

export const ScrollAreaScrollbarVisible = defineComponent(
  function ScrollAreaScrollbarVisible(props: ScrollAreaScrollbarVisibleProps) {
    const rootContext = useScrollAreaRootContext('ScrollAreaScrollbarVisible')
    const scrollbarContext = useScrollAreaScrollbarContext('ScrollAreaScrollbarVisible')
    const isHorizontal = scrollbarContext.isHorizontal

    const sizes = ref<ScrollAreaSizes>({
      content: 0,
      viewport: 0,
      scrollbar: { size: 0, paddingStart: 0, paddingEnd: 0 },
    })
    const hasThumb = computed(() => {
      const ratio = getThumbRatio(sizes.value.viewport, sizes.value.content)
      return Boolean(ratio > 0 && ratio < 1)
    })

    const scrollbarElement = ref<HTMLElement | null>(null)
    const thumbElement = ref<HTMLElement | null>(null)
    const pointerOffset = ref(0)
    let drag: DragState | undefined

    const setScrollbarElement = (element: HTMLElement | null): void => {
      scrollbarElement.value = element
      setRef(props.elementRef, element)
    }

    function onThumbPositionChange(): void {
      if (!hasThumb.value) return
      const viewport = rootContext.viewport.value
      const thumb = thumbElement.value
      if (!viewport || !thumb) return
      if (isHorizontal.value) {
        const offset = getThumbOffsetFromScroll(
          viewport.scrollLeft,
          sizes.value,
          rootContext.dir.value,
        )
        thumb.style.transform = `translate3d(${offset}px, 0, 0)`
      } else {
        const offset = getThumbOffsetFromScroll(viewport.scrollTop, sizes.value)
        thumb.style.transform = `translate3d(0, ${offset}px, 0)`
      }
    }

    function onThumbChange(element: HTMLElement | null): void {
      thumbElement.value = element
      if (element) onThumbPositionChange()
    }

    function measure(): void {
      const scrollbar = scrollbarElement.value
      if (!scrollbar) return
      const viewport = rootContext.viewport.value
      if (isHorizontal.value) {
        sizes.value = {
          content: safeNumber(viewport?.scrollWidth),
          viewport: safeNumber(viewport?.offsetWidth),
          scrollbar: {
            size: safeNumber(scrollbar.clientWidth),
            paddingStart: getComputedPadding(scrollbar, 'paddingLeft'),
            paddingEnd: getComputedPadding(scrollbar, 'paddingRight'),
          },
        }
      } else {
        sizes.value = {
          content: safeNumber(viewport?.scrollHeight),
          viewport: safeNumber(viewport?.offsetHeight),
          scrollbar: {
            size: safeNumber(scrollbar.clientHeight),
            paddingStart: getComputedPadding(scrollbar, 'paddingTop'),
            paddingEnd: getComputedPadding(scrollbar, 'paddingBottom'),
          },
        }
      }
      onThumbPositionChange()
    }

    function getScrollPosition(pointerPos: number, dir?: 'ltr' | 'rtl'): number {
      return getScrollPositionFromPointer(
        pointerPos,
        pointerOffset.value,
        sizes.value,
        dir,
      )
    }

    function onDragScroll(payload: number): void {
      const viewport = rootContext.viewport.value
      if (!viewport) return
      if (isHorizontal.value) {
        viewport.scrollLeft = getScrollPosition(payload, rootContext.dir.value)
      } else {
        viewport.scrollTop = getScrollPosition(payload)
      }
    }

    function handleWheelScroll(event: WheelEvent, payload: number): void {
      const viewport = rootContext.viewport.value
      if (!viewport) return
      if (isHorizontal.value) {
        // A horizontal swipe reports its movement on `deltaX`; prefer the
        // dominant axis and fall back to `deltaY` for a plain vertical wheel.
        const delta =
          Math.abs(event.deltaX) > Math.abs(event.deltaY)
            ? event.deltaX
            : event.deltaY
        const scrollPos = viewport.scrollLeft + delta
        viewport.scrollLeft = scrollPos
        // Prevent the page from scrolling while the wheel moves this area.
        // In RTL `scrollLeft` runs from 0 down to -max.
        if (
          isScrollingWithinScrollbarBounds(
            rootContext.dir.value === 'rtl' ? -scrollPos : scrollPos,
            payload,
          )
        ) {
          event.preventDefault()
        }
      } else {
        const scrollPos = viewport.scrollTop + event.deltaY
        viewport.scrollTop = scrollPos
        if (isScrollingWithinScrollbarBounds(scrollPos, payload)) {
          event.preventDefault()
        }
      }
    }

    function setThumbPointerOffset(event: PointerEvent): void {
      const thumb = thumbElement.value
      const target = event.target as Node | null
      if (thumb && target && thumb.contains(target)) {
        const rect = thumb.getBoundingClientRect()
        pointerOffset.value = isHorizontal.value
          ? event.clientX - rect.left
          : event.clientY - rect.top
      } else {
        pointerOffset.value = 0
      }
    }

    function capturePointer(element: HTMLElement, pointerId: number): void {
      try {
        if (typeof element.setPointerCapture === 'function') {
          element.setPointerCapture(pointerId)
        }
      } catch {
        // Pointer capture is an enhancement; dragging still works through
        // the element's own pointermove handlers without it.
      }
    }

    function releasePointer(element: HTMLElement, pointerId: number): void {
      try {
        if (
          typeof element.hasPointerCapture === 'function' &&
          element.hasPointerCapture(pointerId) &&
          typeof element.releasePointerCapture === 'function'
        ) {
          element.releasePointerCapture(pointerId)
        }
      } catch {
        // Ignore partially implemented pointer capture APIs.
      }
    }

    function handlePointerDown(event: PointerEvent): void {
      const element = scrollbarElement.value
      if (event.button !== 0 || drag || !element) return
      capturePointer(element, event.pointerId)
      setThumbPointerOffset(event)
      // Pointer capture does not prevent text selection in Safari.
      const body = element.ownerDocument?.body
      const restoreSelection = body ? disableTextSelection(body) : () => {}
      const viewport = rootContext.viewport.value
      const restoreScrolling = viewport ? disableSmoothScrolling(viewport) : undefined
      drag = {
        pointerId: event.pointerId,
        element,
        rect: element.getBoundingClientRect(),
        restoreStyles() {
          restoreSelection()
          restoreScrolling?.()
        },
      }
      handlePointerMove(event)
    }

    function handlePointerMove(event: PointerEvent): void {
      if (!drag || drag.pointerId !== event.pointerId) return
      onDragScroll(
        isHorizontal.value
          ? event.clientX - drag.rect.left
          : event.clientY - drag.rect.top,
      )
    }

    function endDrag(event?: PointerEvent): void {
      if (!drag || (event && event.pointerId !== drag.pointerId)) return
      const { element, pointerId, restoreStyles } = drag
      drag = undefined
      restoreStyles()
      releasePointer(element, pointerId)
    }

    onBeforeUnmount(() => {
      endDrag()
      clearObservers()
      unregisterScrollbar()
    })
    onDeactivated(() => endDrag())

    // --- Register with the root so the corner can measure the scrollbar. ----
    let registered: 'x' | 'y' | null = null
    function unregisterScrollbar(): void {
      if (registered === 'x') rootContext.onScrollbarXChange(null)
      else if (registered === 'y') rootContext.onScrollbarYChange(null)
      registered = null
    }
    watch(
      [scrollbarElement, isHorizontal],
      ([element, horizontal]) => {
        unregisterScrollbar()
        if (!element) return
        if (horizontal) {
          rootContext.onScrollbarXChange(element)
          registered = 'x'
        } else {
          rootContext.onScrollbarYChange(element)
          registered = 'y'
        }
      },
      { immediate: true, flush: 'post' },
    )

    // --- Measure the scrollbar, viewport and content on every size change. --
    const observerCleanups: Array<() => void> = []
    function clearObservers(): void {
      while (observerCleanups.length > 0) {
        observerCleanups.pop()!()
      }
    }
    watch(
      [scrollbarElement, rootContext.viewport, rootContext.content, isHorizontal],
      (_values, _oldValues, onCleanup) => {
        clearObservers()
        const scrollbar = scrollbarElement.value
        const viewport = rootContext.viewport.value
        const content = rootContext.content.value
        if (scrollbar) {
          observerCleanups.push(observeElementResize(scrollbar, measure))
        }
        if (viewport) {
          observerCleanups.push(observeElementResize(viewport, measure))
        }
        if (content) {
          observerCleanups.push(observeElementResize(content, measure))
        }
        onCleanup(clearObservers)
        measure()
      },
      { immediate: true, flush: 'post' },
    )

    // --- Native wheel listener on the scrollbar itself (non-passive). -------
    watch(
      scrollbarElement,
      (element, _oldElement, onCleanup) => {
        if (!element) return
        const handleWheel = (event: WheelEvent): void => {
          handleWheelScroll(
            event,
            sizes.value.content - sizes.value.viewport,
          )
        }
        element.addEventListener('wheel', handleWheel, { passive: false })
        onCleanup(() => {
          element.removeEventListener('wheel', handleWheel)
        })
      },
      { immediate: true, flush: 'post' },
    )

    const context: ScrollAreaScrollbarVisibleContextValue = {
      sizes,
      hasThumb,
      onThumbPositionChange,
      onThumbChange,
      handleWheelScroll,
      setThumbPointerOffset,
      onDragScroll,
    }

    return () => {
      const {
        as = 'div',
        asChild = false,
        style,
        children,
        elementRef: _elementRef,
        'data-state': dataState,
        onPointerDown,
        onPointerMove,
        onPointerUp,
        onPointerCancel,
        onLostPointerCapture,
        ...rest
      } = props
      const horizontal = isHorizontal.value
      const dir = rootContext.dir.value
      const thumbSize = getThumbSize(sizes.value)
      const orientationStyle = horizontal
        ? {
            bottom: 0,
            left:
              dir === 'rtl' ? 'var(--reka-scroll-area-corner-width)' : 0,
            right:
              dir === 'ltr' ? 'var(--reka-scroll-area-corner-width)' : undefined,
            '--reka-scroll-area-thumb-width': `${thumbSize}px`,
          }
        : {
            top: 0,
            right: dir === 'ltr' ? 0 : undefined,
            left: dir === 'rtl' ? 0 : undefined,
            bottom: 'var(--reka-scroll-area-corner-height)',
            '--reka-scroll-area-thumb-height': `${thumbSize}px`,
          }
      const scrollbarStyle = mergeStyle(style, {
        position: 'absolute',
        ...orientationStyle,
      })

      const node = (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          elementRef={setScrollbarElement}
          style={scrollbarStyle}
          data-scrollbarimpl=""
          data-orientation={horizontal ? 'horizontal' : 'vertical'}
          data-state={dataState}
          onPointerDown={mergeEventHandlers(onPointerDown, handlePointerDown)}
          onPointerMove={mergeEventHandlers(onPointerMove, handlePointerMove)}
          onPointerUp={mergeEventHandlers(onPointerUp, endDrag)}
          onPointerCancel={mergeEventHandlers(onPointerCancel, endDrag)}
          onLostPointerCapture={mergeEventHandlers(
            onLostPointerCapture,
            endDrag,
          )}
        >
          {children}
        </Primitive>
      )
      return createElement(ScrollAreaScrollbarVisibleContext.Provider, {
        value: context,
        children: node,
      })
    }
  },
  'ScrollAreaScrollbarVisible',
)
