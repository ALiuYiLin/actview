import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'
import type {
  ScrollAreaDirection,
  ScrollAreaOrientation,
  ScrollAreaSizes,
  ScrollAreaType,
} from './types'

export interface ScrollAreaRootContextValue {
  type: ComputedRef<ScrollAreaType>
  dir: ComputedRef<ScrollAreaDirection>
  scrollHideDelay: ComputedRef<number>
  scrollArea: Ref<HTMLElement | null>
  viewport: Ref<HTMLElement | null>
  content: Ref<HTMLElement | null>
  scrollbarX: Ref<HTMLElement | null>
  scrollbarY: Ref<HTMLElement | null>
  scrollbarXEnabled: Ref<boolean>
  scrollbarYEnabled: Ref<boolean>
  onViewportChange: (viewport: HTMLElement | null) => void
  onContentChange: (content: HTMLElement | null) => void
  onScrollbarXChange: (scrollbar: HTMLElement | null) => void
  onScrollbarYChange: (scrollbar: HTMLElement | null) => void
  onScrollbarXEnabledChange: (enabled: boolean) => void
  onScrollbarYEnabledChange: (enabled: boolean) => void
  onCornerWidthChange: (width: number) => void
  onCornerHeightChange: (height: number) => void
}

export const ScrollAreaRootContext =
  createContext<ScrollAreaRootContextValue | null>(null)

export function useScrollAreaRootContext(
  name = 'ScrollAreaRoot',
): ScrollAreaRootContextValue {
  const context = useContext(ScrollAreaRootContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside ScrollAreaRoot.`)
  }
  return context
}

export interface ScrollAreaScrollbarContextValue {
  orientation: ComputedRef<ScrollAreaOrientation>
  isHorizontal: ComputedRef<boolean>
  forceMount: ComputedRef<boolean>
}

export const ScrollAreaScrollbarContext =
  createContext<ScrollAreaScrollbarContextValue | null>(null)

export function useScrollAreaScrollbarContext(
  name = 'ScrollAreaScrollbar',
): ScrollAreaScrollbarContextValue {
  const context = useContext(ScrollAreaScrollbarContext)
  if (!context) {
    throw new Error(
      `[reka-ui] ${name} must be used inside ScrollAreaScrollbar.`,
    )
  }
  return context
}

export interface ScrollAreaScrollbarVisibleContextValue {
  sizes: Ref<ScrollAreaSizes>
  hasThumb: ComputedRef<boolean>
  onThumbPositionChange: () => void
  onThumbChange: (element: HTMLElement | null) => void
  handleWheelScroll: (event: WheelEvent, payload: number) => void
  setThumbPointerOffset: (event: PointerEvent) => void
  onDragScroll: (payload: number) => void
}

export const ScrollAreaScrollbarVisibleContext =
  createContext<ScrollAreaScrollbarVisibleContextValue | null>(null)

export function useScrollAreaScrollbarVisibleContext(
  name = 'ScrollAreaThumb',
): ScrollAreaScrollbarVisibleContextValue {
  const context = useContext(ScrollAreaScrollbarVisibleContext)
  if (!context) {
    throw new Error(
      `[reka-ui] ${name} must be used inside ScrollAreaScrollbar.`,
    )
  }
  return context
}
