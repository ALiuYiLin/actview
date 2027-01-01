import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { ScrollAreaCorner as RekaScrollAreaCorner, ScrollAreaRoot, ScrollAreaScrollbar as RekaScrollAreaScrollbar, ScrollAreaThumb as RekaScrollAreaThumb, ScrollAreaViewport as RekaScrollAreaViewport } from '@actview/reka-ui/scroll-area'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

export type {
  ScrollAreaCornerProps,
  ScrollAreaRootProps as ScrollAreaProps,
  ScrollAreaScrollbarProps,
  ScrollAreaThumbProps,
  ScrollAreaViewportProps,
} from '@actview/reka-ui/scroll-area'
export const ScrollArea = styled(ScrollAreaRoot, 'scroll-area')
export const ScrollAreaViewport = styled(RekaScrollAreaViewport, 'scroll-area-viewport')
export const ScrollAreaScrollbar = styled(RekaScrollAreaScrollbar, 'scroll-area-scrollbar')
export const ScrollAreaThumb = styled(RekaScrollAreaThumb, 'scroll-area-thumb')
export const ScrollAreaCorner = styled(RekaScrollAreaCorner, 'scroll-area-corner')
