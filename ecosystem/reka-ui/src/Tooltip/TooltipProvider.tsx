import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { TooltipProviderContext } from './context'
import type { TooltipProviderContextValue } from './context'
import type { TooltipContentProps } from './TooltipContent'

export interface TooltipProviderProps {
  delayDuration?: number
  skipDelayDuration?: number
  disableHoverableContent?: boolean
  disableClosingTrigger?: boolean
  disabled?: boolean
  ignoreNonKeyboardFocus?: boolean
  /** Default Popper props for every tooltip content below this provider. */
  content?: TooltipContentProps
  children?: VNodeChildren
}

export const TooltipProvider = defineComponent(function TooltipProvider(
  props: TooltipProviderProps,
) {
  const isOpenDelayed = ref(true)
  let skipTimer: number | undefined
  const clearSkipTimer = (): void => {
    if (skipTimer !== undefined) window.clearTimeout(skipTimer)
    skipTimer = undefined
  }
  const onOpen = (): void => {
    clearSkipTimer()
    isOpenDelayed.value = false
  }
  const onClose = (): void => {
    clearSkipTimer()
    skipTimer = window.setTimeout(() => {
      skipTimer = undefined
      isOpenDelayed.value = true
    }, props.skipDelayDuration ?? 300)
  }
  onBeforeUnmount(clearSkipTimer)

  const context: TooltipProviderContextValue = {
    isOpenDelayed,
    delayDuration: computed(() => props.delayDuration ?? 700),
    onOpen,
    onClose,
    disableHoverableContent: computed(
      () => props.disableHoverableContent === true,
    ),
    disableClosingTrigger: computed(
      () => props.disableClosingTrigger === true,
    ),
    disabled: computed(() => props.disabled === true),
    ignoreNonKeyboardFocus: computed(
      () => props.ignoreNonKeyboardFocus === true,
    ),
    content: computed(() => props.content),
  }

  return () =>
    createElement(TooltipProviderContext.Provider, {
      value: context,
      children: props.children,
    })
}, 'TooltipProvider')
