import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
  watchEffect,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import { mergeEventHandlers } from '../internal/merge'
import type { PrimitiveProps } from '../internal/primitive'
import {
  useScrollAreaRootContext,
  useScrollAreaScrollbarContext,
} from './context'
import { ScrollAreaScrollbarVisible } from './ScrollAreaScrollbarVisible'

export interface ScrollAreaScrollbarScrollProps extends PrimitiveProps {
  forceMount?: boolean
  children?: VNodeChildren
}

type ScrollState = 'hidden' | 'scrolling' | 'interacting' | 'idle'

/**
 * Shows the scrollbar while the viewport scrolls along this axis. It stays
 * mounted while the pointer is over it, even if scrolling pauses longer than
 * `scrollHideDelay`, so a slow thumb drag never loses its pointerup.
 */
export const ScrollAreaScrollbarScroll = defineComponent(
  function ScrollAreaScrollbarScroll(props: ScrollAreaScrollbarScrollProps) {
    const rootContext = useScrollAreaRootContext('ScrollAreaScrollbarScroll')
    const scrollbarContext = useScrollAreaScrollbarContext('ScrollAreaScrollbarScroll')
    const state = ref<ScrollState>('hidden')
    const isPointerInside = ref(false)
    let scrollEndTimeout: ReturnType<typeof setTimeout> | undefined

    const visible = computed(() => state.value !== 'hidden')
    const forceMount = computed(
      () => props.forceMount ?? scrollbarContext.forceMount.value,
    )

    function clearScrollEnd(): void {
      if (scrollEndTimeout !== undefined) {
        clearTimeout(scrollEndTimeout)
        scrollEndTimeout = undefined
      }
    }

    function debounceScrollEnd(): void {
      clearScrollEnd()
      scrollEndTimeout = setTimeout(() => {
        scrollEndTimeout = undefined
        if (state.value === 'scrolling') state.value = 'idle'
      }, 100)
    }

    function handlePointerEnter(): void {
      isPointerInside.value = true
      if (state.value === 'scrolling' || state.value === 'idle') {
        state.value = 'interacting'
      }
    }

    function handlePointerLeave(): void {
      isPointerInside.value = false
      if (state.value === 'interacting') state.value = 'idle'
    }

    watch(
      [rootContext.viewport, scrollbarContext.isHorizontal],
      (_values, _oldValues, onCleanup) => {
        const viewport = rootContext.viewport.value
        if (!viewport) return
        const scrollKey = scrollbarContext.isHorizontal.value
          ? 'scrollLeft'
          : 'scrollTop'
        let previous = viewport[scrollKey]
        const handleScroll = (): void => {
          const position = viewport[scrollKey]
          if (position === previous) return
          previous = position
          if (state.value !== 'interacting') {
            state.value = 'scrolling'
            debounceScrollEnd()
          }
          if (isPointerInside.value) state.value = 'interacting'
        }
        viewport.addEventListener('scroll', handleScroll)
        onCleanup(() => viewport.removeEventListener('scroll', handleScroll))
      },
      { immediate: true, flush: 'post' },
    )

    watchEffect((onCleanup) => {
      if (state.value !== 'idle') return
      const timeout = setTimeout(() => {
        if (state.value === 'idle') state.value = 'hidden'
      }, rootContext.scrollHideDelay.value)
      onCleanup(() => clearTimeout(timeout))
    })

    onBeforeUnmount(clearScrollEnd)

    return () => {
      const {
        forceMount: _forceMount,
        children,
        onPointerEnter,
        onPointerDown,
        onPointerLeave,
        ...rest
      } = props
      if (!forceMount.value && !visible.value) return null
      return (
        <ScrollAreaScrollbarVisible
          {...rest}
          data-state={visible.value ? 'visible' : 'hidden'}
          onPointerEnter={mergeEventHandlers(
            onPointerEnter,
            handlePointerEnter,
          )}
          onPointerDown={mergeEventHandlers(onPointerDown, handlePointerEnter)}
          onPointerLeave={mergeEventHandlers(
            onPointerLeave,
            handlePointerLeave,
          )}
        >
          {children}
        </ScrollAreaScrollbarVisible>
      )
    }
  },
  'ScrollAreaScrollbarScroll',
)
