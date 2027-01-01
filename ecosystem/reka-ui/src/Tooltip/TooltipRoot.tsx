import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  useId,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { PopperRoot } from '../internal/popper'
import { useControllableState } from '../internal/state'
import { TooltipContext, useTooltipProviderContext } from './context'
import type { TooltipContextValue, TooltipState } from './context'

export interface TooltipRootScope {
  open: boolean
}

export interface TooltipRootProps {
  open?: boolean
  defaultOpen?: boolean
  delayDuration?: number
  disableHoverableContent?: boolean
  disableClosingTrigger?: boolean
  disabled?: boolean
  ignoreNonKeyboardFocus?: boolean
  onOpenChange?: (open: boolean) => void
  children?: VNodeChildren | ((scope: TooltipRootScope) => any)
}

export const TooltipRoot = defineComponent(function TooltipRoot(
  props: TooltipRootProps,
) {
  const provider = useTooltipProviderContext('TooltipRoot')
  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (value) => props.onOpenChange?.(value),
  })
  const baseId = useId()
  const generatedContentId = `${baseId}-tooltip-content`
  const contentId = ref(generatedContentId)
  const trigger = ref<HTMLElement | null>(null)
  const openEventId = Symbol('tooltip.open')
  const wasOpenDelayed = ref(false)
  const delayDuration = computed(
    () => props.delayDuration ?? provider.delayDuration.value,
  )
  const disableHoverableContent = computed(
    () =>
      props.disableHoverableContent ??
      provider.disableHoverableContent.value,
  )
  const disableClosingTrigger = computed(
    () =>
      props.disableClosingTrigger ??
      provider.disableClosingTrigger.value,
  )
  const disabled = computed(
    () => props.disabled ?? provider.disabled.value,
  )
  const ignoreNonKeyboardFocus = computed(
    () =>
      props.ignoreNonKeyboardFocus ??
      provider.ignoreNonKeyboardFocus.value,
  )
  let openTimer: number | undefined
  let graceTimer: number | undefined

  const clearOpenTimer = (): void => {
    if (openTimer !== undefined) window.clearTimeout(openTimer)
    openTimer = undefined
  }
  const clearGraceTimer = (): void => {
    if (graceTimer !== undefined) window.clearTimeout(graceTimer)
    graceTimer = undefined
  }
  const handleOpen = (): void => {
    clearOpenTimer()
    clearGraceTimer()
    wasOpenDelayed.value = false
    open.value = true
  }
  const handleDelayedOpen = (): void => {
    clearOpenTimer()
    clearGraceTimer()
    openTimer = window.setTimeout(() => {
      openTimer = undefined
      wasOpenDelayed.value = true
      open.value = true
    }, delayDuration.value)
  }
  const handleClose = (): void => {
    clearOpenTimer()
    clearGraceTimer()
    open.value = false
  }
  const scheduleGraceClose = (): void => {
    clearGraceTimer()
    graceTimer = window.setTimeout(() => {
      graceTimer = undefined
      handleClose()
    }, 150)
  }
  const handleTriggerEnter = (): void => {
    clearGraceTimer()
    if (provider.isOpenDelayed.value) handleDelayedOpen()
    else handleOpen()
  }
  const handleTriggerLeave = (): void => {
    if (disableHoverableContent.value) {
      handleClose()
      return
    }
    clearOpenTimer()
    if (open.value) scheduleGraceClose()
  }
  const handleContentEnter = (): void => {
    if (!disableHoverableContent.value) clearGraceTimer()
  }
  const handleContentLeave = (): void => {
    if (!disableHoverableContent.value) scheduleGraceClose()
  }
  const stateAttribute = computed<TooltipState>(() => {
    if (!open.value) return 'closed'
    return wasOpenDelayed.value ? 'delayed-open' : 'instant-open'
  })

  watch(
    open,
    (isOpen) => {
      if (isOpen) {
        provider.onOpen()
        if (typeof document !== 'undefined') {
          document.dispatchEvent(
            new CustomEvent('tooltip.open', { detail: openEventId }),
          )
        }
      } else {
        provider.onClose()
      }
    },
  )
  onBeforeUnmount(() => {
    clearOpenTimer()
    clearGraceTimer()
    if (open.value) provider.onClose()
  })

  const context: TooltipContextValue = {
    openEventId,
    contentId,
    open,
    stateAttribute,
    trigger,
    onTriggerChange: (element) => {
      trigger.value = element
    },
    onTriggerEnter: handleTriggerEnter,
    onTriggerLeave: handleTriggerLeave,
    onContentEnter: handleContentEnter,
    onContentLeave: handleContentLeave,
    onOpen: handleOpen,
    onClose: handleClose,
    disableHoverableContent,
    disableClosingTrigger,
    disabled,
    ignoreNonKeyboardFocus,
    generatedContentId,
  }

  return () => {
    const content =
      typeof props.children === 'function'
        ? props.children({ open: open.value })
        : props.children
    return createElement(TooltipContext.Provider, {
      value: context,
      children: createElement(PopperRoot, { children: content }),
    })
  }
}, 'TooltipRoot')
