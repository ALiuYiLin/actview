import {
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useAvatarContext } from './context'

export interface AvatarFallbackProps extends PrimitiveProps {
  /** Delay rendering the fallback for slow connections. */
  delayMs?: number
}

export const AvatarFallback = defineComponent(function AvatarFallback(
  props: AvatarFallbackProps,
) {
  const context = useAvatarContext('AvatarFallback')
  const canRender = ref(props.delayMs === undefined)
  let timer: number | undefined

  const clearTimer = (): void => {
    if (timer !== undefined) {
      if (typeof window !== 'undefined') window.clearTimeout(timer)
      timer = undefined
    }
  }
  watch(
    () => props.delayMs,
    (delay) => {
      clearTimer()
      if (delay === undefined || delay <= 0) {
        canRender.value = true
        return
      }
      canRender.value = false
      if (typeof window !== 'undefined') {
        timer = window.setTimeout(() => {
          timer = undefined
          canRender.value = true
        }, delay)
      }
    },
    { immediate: true },
  )
  onBeforeUnmount(clearTimer)

  return () => {
    if (!canRender.value || context.imageLoadingStatus.value === 'loaded') {
      return null
    }
    const { as = 'span', asChild = false, delayMs: _delayMs, children, ...rest } = props
    return (
      <Primitive {...rest} as={as} asChild={asChild}>
        {children}
      </Primitive>
    )
  }
}, 'AvatarFallback')
