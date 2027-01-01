import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import type { PrimitiveProps } from '../internal/primitive'
import {
  useScrollAreaRootContext,
  useScrollAreaScrollbarContext,
} from './context'
import { ScrollAreaScrollbarVisible } from './ScrollAreaScrollbarVisible'
import { observeElementResize, safeNumber } from './utils'

export interface ScrollAreaScrollbarAutoProps extends PrimitiveProps {
  /**
   * Internal gate used by the hover and glimpse modes: the overflow scrollbar
   * is only shown while the parent mode is active.
   */
  active?: boolean
  /** Keep the scrollbar mounted while hidden. */
  forceMount?: boolean
  children?: VNodeChildren
}

/**
 * Shows the scrollbar only while the viewport overflows on its axis.
 */
export const ScrollAreaScrollbarAuto = defineComponent(
  function ScrollAreaScrollbarAuto(props: ScrollAreaScrollbarAutoProps) {
    const rootContext = useScrollAreaRootContext('ScrollAreaScrollbarAuto')
    const scrollbarContext = useScrollAreaScrollbarContext('ScrollAreaScrollbarAuto')
    const isHorizontal = scrollbarContext.isHorizontal
    const overflow = ref(false)

    function measureOverflow(): void {
      const viewport = rootContext.viewport.value
      if (!viewport) {
        overflow.value = false
        return
      }
      overflow.value = isHorizontal.value
        ? safeNumber(viewport.offsetWidth) < safeNumber(viewport.scrollWidth)
        : safeNumber(viewport.offsetHeight) < safeNumber(viewport.scrollHeight)
    }

    const observerCleanups: Array<() => void> = []
    function clearObservers(): void {
      while (observerCleanups.length > 0) {
        observerCleanups.pop()!()
      }
    }

    watch(
      [rootContext.viewport, rootContext.content, isHorizontal],
      (_values, _oldValues, onCleanup) => {
        clearObservers()
        const viewport = rootContext.viewport.value
        const content = rootContext.content.value
        if (viewport) {
          observerCleanups.push(observeElementResize(viewport, measureOverflow))
        }
        if (content) {
          observerCleanups.push(observeElementResize(content, measureOverflow))
        }
        onCleanup(clearObservers)
        measureOverflow()
      },
      { immediate: true, flush: 'post' },
    )
    onBeforeUnmount(clearObservers)

    const active = computed(() => props.active ?? true)
    const forceMount = computed(
      () => props.forceMount ?? scrollbarContext.forceMount.value,
    )
    const present = computed(
      () => forceMount.value || (active.value && overflow.value),
    )
    const dataState = computed<'visible' | 'hidden'>(() =>
      active.value && overflow.value ? 'visible' : 'hidden',
    )

    return () => {
      if (!present.value) return null
      const {
        active: _active,
        forceMount: _forceMount,
        children,
        ...rest
      } = props
      return (
        <ScrollAreaScrollbarVisible
          {...rest}
          data-state={dataState.value}
        >
          {children}
        </ScrollAreaScrollbarVisible>
      )
    }
  },
  'ScrollAreaScrollbarAuto',
)
