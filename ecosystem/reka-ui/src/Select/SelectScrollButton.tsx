import {
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { mergeEventHandlers, mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSelectContentContext } from './context'
import type { SelectContentContextValue } from './context'

type ScrollSide = 'up' | 'down'

function useScrollButton(side: ScrollSide, content: SelectContentContextValue) {
  const canScroll = ref(false)
  let timer: ReturnType<typeof setInterval> | null = null

  watch(
    [content.viewport, content.isPositioned],
    ([viewport, positioned], _old, onCleanup) => {
      if (!viewport || !positioned) {
        canScroll.value = false
        return
      }
      const update = (): void => {
        canScroll.value =
          side === 'up'
            ? viewport.scrollTop > 0
            : viewport.scrollTop + viewport.clientHeight <
              viewport.scrollHeight - 1
      }
      update()
      viewport.addEventListener('scroll', update)
      onCleanup(() => {
        viewport.removeEventListener('scroll', update)
      })
    },
    { immediate: true, flush: 'post' },
  )

  const stop = (): void => {
    if (timer !== null) {
      clearInterval(timer)
      timer = null
    }
  }
  const start = (): void => {
    if (timer !== null) return
    timer = setInterval(() => {
      const viewport = content.viewport.value
      if (!viewport) return
      const step = content.selectedItem.value?.offsetHeight || 32
      viewport.scrollTop += side === 'up' ? -step : step
    }, 50)
  }
  const handlePointerDown = (): void => {
    start()
  }
  const handlePointerMove = (): void => {
    content.onItemLeave()
    start()
  }
  onBeforeUnmount(stop)

  return {
    canScroll,
    handlePointerDown,
    handlePointerMove,
    handlePointerLeave: stop,
  }
}

export interface SelectScrollUpButtonProps extends PrimitiveProps {}
export interface SelectScrollDownButtonProps extends PrimitiveProps {}

export function SelectScrollUpButton(
  props: SelectScrollUpButtonProps,
) {
  const {
    as = 'div',
    asChild = false,
    children,
    onPointerDown,
    onPointerMove,
    onPointerLeave,
    style,
    ...rest
  } = props
  const content = useSelectContentContext()
  const scroll = useScrollButton('up', content as SelectContentContextValue)
  return (
    <>
      {scroll.canScroll.value ? (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          aria-hidden="true"
          style={mergeStyle(style, { flexShrink: 0 })}
          onPointerDown={mergeEventHandlers(
            onPointerDown,
            scroll.handlePointerDown,
          )}
          onPointerMove={mergeEventHandlers(
            onPointerMove,
            scroll.handlePointerMove,
          )}
          onPointerLeave={mergeEventHandlers(
            onPointerLeave,
            scroll.handlePointerLeave,
          )}
        >
          {children}
        </Primitive>
      ) : null}
    </>
  )
}

export function SelectScrollDownButton(
  props: SelectScrollDownButtonProps,
) {
  const {
    as = 'div',
    asChild = false,
    children,
    onPointerDown,
    onPointerMove,
    onPointerLeave,
    style,
    ...rest
  } = props
  const content = useSelectContentContext()
  const scroll = useScrollButton(
    'down',
    content as SelectContentContextValue,
  )
  return (
    <>
      {scroll.canScroll.value ? (
        <Primitive
          {...rest}
          as={as}
          asChild={asChild}
          aria-hidden="true"
          style={mergeStyle(style, { flexShrink: 0 })}
          onPointerDown={mergeEventHandlers(
            onPointerDown,
            scroll.handlePointerDown,
          )}
          onPointerMove={mergeEventHandlers(
            onPointerMove,
            scroll.handlePointerMove,
          )}
          onPointerLeave={mergeEventHandlers(
            onPointerLeave,
            scroll.handlePointerLeave,
          )}
        >
          {children}
        </Primitive>
      ) : null}
    </>
  )
}
