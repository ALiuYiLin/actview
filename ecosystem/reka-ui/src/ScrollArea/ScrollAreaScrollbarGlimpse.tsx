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
import { ScrollAreaScrollbarAuto } from './ScrollAreaScrollbarAuto'

export interface ScrollAreaScrollbarGlimpseProps extends PrimitiveProps {
  forceMount?: boolean
  children?: VNodeChildren
}

type GlimpseState =
  | 'hidden'
  | 'glimpse'
  | 'scrolling'
  | 'interacting'
  | 'idle'

/**
 * Shows the overflow scrollbars briefly when the pointer enters the area,
 * then hides them until the user scrolls or interacts with the scrollbar.
 */
export const ScrollAreaScrollbarGlimpse = defineComponent(
  function ScrollAreaScrollbarGlimpse(props: ScrollAreaScrollbarGlimpseProps) {
    const rootContext = useScrollAreaRootContext('ScrollAreaScrollbarGlimpse')
    const scrollbarContext = useScrollAreaScrollbarContext('ScrollAreaScrollbarGlimpse')
    const state = ref<GlimpseState>('hidden')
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

    function handleAreaPointerEnter(): void {
      if (state.value === 'hidden' || state.value === 'glimpse') {
        state.value = 'glimpse'
      } else if (state.value === 'idle') {
        state.value = 'interacting'
      }
    }

    function handleAreaPointerLeave(): void {
      if (state.value === 'glimpse') state.value = 'hidden'
      else if (state.value === 'interacting') state.value = 'idle'
    }

    function handleScrollbarPointerEnter(): void {
      if (state.value === 'hidden' || state.value === 'glimpse') {
        state.value = 'glimpse'
      } else if (state.value === 'scrolling' || state.value === 'idle') {
        state.value = 'interacting'
      }
    }

    function handleScrollbarPointerLeave(): void {
      if (state.value === 'interacting') state.value = 'idle'
      else if (state.value === 'glimpse') state.value = 'hidden'
    }

    watch(
      rootContext.scrollArea,
      (scrollArea, _oldArea, onCleanup) => {
        if (!scrollArea) return
        scrollArea.addEventListener('pointerenter', handleAreaPointerEnter)
        scrollArea.addEventListener('pointerleave', handleAreaPointerLeave)
        onCleanup(() => {
          scrollArea.removeEventListener('pointerenter', handleAreaPointerEnter)
          scrollArea.removeEventListener('pointerleave', handleAreaPointerLeave)
        })
      },
      { immediate: true, flush: 'post' },
    )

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
        }
        viewport.addEventListener('scroll', handleScroll)
        onCleanup(() => viewport.removeEventListener('scroll', handleScroll))
      },
      { immediate: true, flush: 'post' },
    )

    // Both the introductory glimpse and the post-scroll idle state hide after
    // the configured delay. Changing the delay restarts a pending timer.
    watchEffect((onCleanup) => {
      if (state.value !== 'glimpse' && state.value !== 'idle') return
      const timeout = setTimeout(() => {
        state.value = 'hidden'
      }, rootContext.scrollHideDelay.value)
      onCleanup(() => clearTimeout(timeout))
    })

    onBeforeUnmount(clearScrollEnd)

    return () => {
      const {
        forceMount: _forceMount,
        children,
        onPointerEnter,
        onPointerLeave,
        ...rest
      } = props
      return (
        <ScrollAreaScrollbarAuto
          {...rest}
          active={visible.value}
          forceMount={forceMount.value}
          onPointerEnter={mergeEventHandlers(
            onPointerEnter,
            handleScrollbarPointerEnter,
          )}
          onPointerLeave={mergeEventHandlers(
            onPointerLeave,
            handleScrollbarPointerLeave,
          )}
        >
          {children}
        </ScrollAreaScrollbarAuto>
      )
    }
  },
  'ScrollAreaScrollbarGlimpse',
)
