import {
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { mergeStyle, setRef } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  useScrollAreaRootContext,
  useScrollAreaScrollbarVisibleContext,
} from './context'
import { addUnlinkedScrollListener } from './utils'

export interface ScrollAreaThumbProps extends PrimitiveProps {
  children?: VNodeChildren
}

export const ScrollAreaThumb = defineComponent(function ScrollAreaThumb(
  props: ScrollAreaThumbProps,
) {
  const rootContext = useScrollAreaRootContext('ScrollAreaThumb')
  const scrollbarContext = useScrollAreaScrollbarVisibleContext('ScrollAreaThumb')
  const thumbElement = ref<HTMLElement | null>(null)

  const setThumbElement = (element: HTMLElement | null): void => {
    thumbElement.value = element
    setRef(props.elementRef, element)
  }

  // The measuring scrollbar needs the thumb node before it can position it.
  watch(
    thumbElement,
    (element) => {
      scrollbarContext.onThumbChange(element)
    },
    { immediate: true, flush: 'post' },
  )
  // A thumb that mounts late should position itself from the current sizes.
  watch(
    () => scrollbarContext.sizes.value,
    () => {
      scrollbarContext.onThumbPositionChange()
    },
    { flush: 'post' },
  )
  // Native events start the frame loop; position changes keep it alive during
  // momentum scrolling after the events have stopped.
  watch(
    rootContext.viewport,
    (viewport, _oldViewport, onCleanup) => {
      if (!viewport) return
      const cleanup = addUnlinkedScrollListener(
        viewport,
        scrollbarContext.onThumbPositionChange,
      )
      scrollbarContext.onThumbPositionChange()
      onCleanup(cleanup)
    },
    { immediate: true, flush: 'post' },
  )
  onBeforeUnmount(() => {
    scrollbarContext.onThumbChange(null)
  })

  return () => {
    const { as = 'div', asChild = false, style, children, ...rest } = props
    const thumbStyle = mergeStyle(style, {
      width: 'var(--reka-scroll-area-thumb-width)',
      height: 'var(--reka-scroll-area-thumb-height)',
    })
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={setThumbElement}
        data-state={scrollbarContext.hasThumb.value ? 'visible' : 'hidden'}
        style={thumbStyle}
      >
        {children}
      </Primitive>
    )
  }
}, 'ScrollAreaThumb')
