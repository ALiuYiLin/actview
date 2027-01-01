import {
  computed,
  defineComponent,
  ref,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { mergeStyle, setRef } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { ScrollAreaRootContext } from './context'
import type { ScrollAreaRootContextValue } from './context'
import type { ScrollAreaDirection, ScrollAreaType } from './types'

export interface ScrollAreaRootProps extends PrimitiveProps {
  /**
   * Scrollbar visibility mode.
   *
   * `auto` shows a scrollbar while the content overflows on its axis, `always`
   * keeps it rendered, `scroll` shows it while the area scrolls along that
   * axis, `hover` shows it while the pointer is over the area, and `glimpse`
   * briefly shows it when the pointer enters the area.
   */
  type?: ScrollAreaType
  /** Reading direction used for horizontal positioning and RTL scroll math. */
  dir?: ScrollAreaDirection
  /** Time in milliseconds before a transient scrollbar is hidden. */
  scrollHideDelay?: number
  children?: VNodeChildren
}

export const ScrollAreaRoot = defineComponent(function ScrollAreaRoot(
  props: ScrollAreaRootProps,
) {
  const type = computed<ScrollAreaType>(() => props.type ?? 'hover')
  const dir = computed<ScrollAreaDirection>(() => props.dir ?? 'ltr')
  const scrollHideDelay = computed(() => props.scrollHideDelay ?? 600)

  const cornerWidth = ref(0)
  const cornerHeight = ref(0)
  const scrollArea = ref<HTMLElement | null>(null)
  const viewport = ref<HTMLElement | null>(null)
  const content = ref<HTMLElement | null>(null)
  const scrollbarX = ref<HTMLElement | null>(null)
  const scrollbarY = ref<HTMLElement | null>(null)
  const scrollbarXEnabled = ref(false)
  const scrollbarYEnabled = ref(false)

  const context: ScrollAreaRootContextValue = {
    type,
    dir,
    scrollHideDelay,
    scrollArea,
    viewport,
    content,
    scrollbarX,
    scrollbarY,
    scrollbarXEnabled,
    scrollbarYEnabled,
    onViewportChange: (element) => {
      viewport.value = element
    },
    onContentChange: (element) => {
      content.value = element
    },
    onScrollbarXChange: (element) => {
      scrollbarX.value = element
    },
    onScrollbarYChange: (element) => {
      scrollbarY.value = element
    },
    onScrollbarXEnabledChange: (enabled) => {
      scrollbarXEnabled.value = enabled
    },
    onScrollbarYEnabledChange: (enabled) => {
      scrollbarYEnabled.value = enabled
    },
    onCornerWidthChange: (width) => {
      cornerWidth.value = width
    },
    onCornerHeightChange: (height) => {
      cornerHeight.value = height
    },
  }

  // Stable callback: re-creating a function ref on every render would make
  // ActView detach and reattach the element, resetting `scrollArea`.
  const setScrollArea = (element: HTMLElement | null): void => {
    scrollArea.value = element
    setRef(props.elementRef, element)
  }

  return () => {
    const {
      as = 'div',
      asChild = false,
      type: _type,
      dir: _dir,
      scrollHideDelay: _scrollHideDelay,
      style,
      children,
      ...rest
    } = props
    const rootStyle = mergeStyle(style, {
      position: 'relative',
      '--reka-scroll-area-corner-width': `${cornerWidth.value}px`,
      '--reka-scroll-area-corner-height': `${cornerHeight.value}px`,
    })
    const root = (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        elementRef={setScrollArea}
        dir={dir.value}
        style={rootStyle}
      >
        {children}
      </Primitive>
    )
    return createElement(ScrollAreaRootContext.Provider, {
      value: context,
      children: root,
    })
  }
}, 'ScrollAreaRoot')
