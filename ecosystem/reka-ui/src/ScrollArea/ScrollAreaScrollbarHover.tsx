import {
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import type { VNodeChildren } from '@actview/jsx'
import type { PrimitiveProps } from '../internal/primitive'
import { useScrollAreaRootContext } from './context'
import { ScrollAreaScrollbarAuto } from './ScrollAreaScrollbarAuto'

export interface ScrollAreaScrollbarHoverProps extends PrimitiveProps {
  forceMount?: boolean
  children?: VNodeChildren
}

/**
 * Shows the scrollbar while the pointer is over the scroll area, with a delay
 * before hiding so moving between the content and the scrollbar is forgiving.
 */
export const ScrollAreaScrollbarHover = defineComponent(
  function ScrollAreaScrollbarHover(props: ScrollAreaScrollbarHoverProps) {
    const rootContext = useScrollAreaRootContext('ScrollAreaScrollbarHover')
    const hovered = ref(false)
    let hideTimeout: ReturnType<typeof setTimeout> | undefined

    function clearHideTimeout(): void {
      if (hideTimeout !== undefined) {
        clearTimeout(hideTimeout)
        hideTimeout = undefined
      }
    }

    watch(
      rootContext.scrollArea,
      (scrollArea, _oldArea, onCleanup) => {
        if (!scrollArea) return
        const handlePointerEnter = (): void => {
          clearHideTimeout()
          hovered.value = true
        }
        const handlePointerLeave = (): void => {
          clearHideTimeout()
          hideTimeout = setTimeout(() => {
            hideTimeout = undefined
            hovered.value = false
          }, rootContext.scrollHideDelay.value)
        }
        scrollArea.addEventListener('pointerenter', handlePointerEnter)
        scrollArea.addEventListener('pointerleave', handlePointerLeave)
        onCleanup(() => {
          clearHideTimeout()
          scrollArea.removeEventListener('pointerenter', handlePointerEnter)
          scrollArea.removeEventListener('pointerleave', handlePointerLeave)
        })
      },
      { immediate: true, flush: 'post' },
    )
    onBeforeUnmount(clearHideTimeout)

    return () => {
      const { forceMount, children, ...rest } = props
      return (
        <ScrollAreaScrollbarAuto
          {...rest}
          active={hovered.value}
          forceMount={forceMount}
        >
          {children}
        </ScrollAreaScrollbarAuto>
      )
    }
  },
  'ScrollAreaScrollbarHover',
)
