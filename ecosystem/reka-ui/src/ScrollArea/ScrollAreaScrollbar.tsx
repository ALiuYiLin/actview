import {
  computed,
  defineComponent,
  onUnmounted,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import type { PrimitiveProps } from '../internal/primitive'
import {
  ScrollAreaScrollbarContext,
  useScrollAreaRootContext,
} from './context'
import type { ScrollAreaScrollbarContextValue } from './context'
import { ScrollAreaScrollbarAuto } from './ScrollAreaScrollbarAuto'
import { ScrollAreaScrollbarGlimpse } from './ScrollAreaScrollbarGlimpse'
import { ScrollAreaScrollbarHover } from './ScrollAreaScrollbarHover'
import { ScrollAreaScrollbarScroll } from './ScrollAreaScrollbarScroll'
import { ScrollAreaScrollbarVisible } from './ScrollAreaScrollbarVisible'
import type { ScrollAreaOrientation } from './types'

export interface ScrollAreaScrollbarProps extends PrimitiveProps {
  /** The orientation of the scrollbar. Defaults to `vertical`. */
  orientation?: ScrollAreaOrientation
  /**
   * Keep the scrollbar mounted while hidden, so an exit animation can run.
   * Its `data-state` still reflects whether it is currently visible.
   */
  forceMount?: boolean
  children?: VNodeChildren
}

export const ScrollAreaScrollbar = defineComponent(function ScrollAreaScrollbar(
  props: ScrollAreaScrollbarProps,
) {
  const rootContext = useScrollAreaRootContext('ScrollAreaScrollbar')
  const orientation = computed<ScrollAreaOrientation>(
    () => props.orientation ?? 'vertical',
  )
  const isHorizontal = computed(() => orientation.value === 'horizontal')
  const forceMount = computed(() => props.forceMount ?? false)

  // Tell the viewport which native overflow axis to enable. Without an active
  // scrollbar the viewport stays `overflow: hidden`, preserving ellipsis and
  // preventing a native scrollbar from appearing.
  let enabled: ScrollAreaOrientation | undefined
  function disableEnabledAxis(): void {
    if (enabled === 'horizontal') {
      rootContext.onScrollbarXEnabledChange(false)
    } else if (enabled === 'vertical') {
      rootContext.onScrollbarYEnabledChange(false)
    }
    enabled = undefined
  }
  function enableCurrentAxis(): void {
    if (enabled === orientation.value) return
    disableEnabledAxis()
    if (orientation.value === 'horizontal') {
      rootContext.onScrollbarXEnabledChange(true)
      enabled = 'horizontal'
    } else {
      rootContext.onScrollbarYEnabledChange(true)
      enabled = 'vertical'
    }
  }
  watch(orientation, enableCurrentAxis, { immediate: true })
  onUnmounted(disableEnabledAxis)

  const context: ScrollAreaScrollbarContextValue = {
    orientation,
    isHorizontal,
    forceMount,
  }

  return () => {
    const {
      orientation: _orientation,
      forceMount: _forceMount,
      children,
      ...rest
    } = props
    const type = rootContext.type.value
    const mount = forceMount.value
    let mode: any = null
    if (type === 'hover') {
      mode = (
        <ScrollAreaScrollbarHover {...rest} forceMount={mount}>
          {children}
        </ScrollAreaScrollbarHover>
      )
    } else if (type === 'scroll') {
      mode = (
        <ScrollAreaScrollbarScroll {...rest} forceMount={mount}>
          {children}
        </ScrollAreaScrollbarScroll>
      )
    } else if (type === 'glimpse') {
      mode = (
        <ScrollAreaScrollbarGlimpse {...rest} forceMount={mount}>
          {children}
        </ScrollAreaScrollbarGlimpse>
      )
    } else if (type === 'auto') {
      mode = (
        <ScrollAreaScrollbarAuto {...rest} forceMount={mount}>
          {children}
        </ScrollAreaScrollbarAuto>
      )
    } else if (type === 'always') {
      mode = (
        <ScrollAreaScrollbarVisible {...rest} data-state="visible">
          {children}
        </ScrollAreaScrollbarVisible>
      )
    }
    return createElement(ScrollAreaScrollbarContext.Provider, {
      value: context,
      children: mode,
    })
  }
}, 'ScrollAreaScrollbar')
