import {
  computed,
  defineComponent,
  onBeforeUnmount,
  ref,
  watch,
} from 'actview'
import { createElement } from '@actview/jsx'
import type { VNodeChildren } from '@actview/jsx'
import { PopperRoot } from '../internal/popper'
import { useControllableState } from '../internal/state'
import { HoverCardContext } from './context'
import type { HoverCardContextValue } from './context'

export interface HoverCardRootScope {
  open: boolean
}

export interface HoverCardRootProps {
  open?: boolean
  defaultOpen?: boolean
  openDelay?: number
  closeDelay?: number
  enableTouch?: boolean
  onOpenChange?: (open: boolean) => void
  children?: VNodeChildren | ((scope: HoverCardRootScope) => any)
}

export const HoverCardRoot = defineComponent(function HoverCardRoot(
  props: HoverCardRootProps,
) {
  const open = useControllableState<boolean>({
    value: () => props.open,
    defaultValue: props.defaultOpen ?? false,
    onChange: (value) => props.onOpenChange?.(value),
  })
  const enableTouch = computed(() => props.enableTouch === true)
  const triggerElement = ref<HTMLElement | null>(null)
  const hasSelectionRef = ref(false)
  const isPointerDownOnContentRef = ref(false)
  let openTimer: number | undefined
  let closeTimer: number | undefined
  const openRequesters = new Set<object>()
  const anonymousRequester = {}

  const clearOpenTimer = (): void => {
    if (openTimer !== undefined) window.clearTimeout(openTimer)
    openTimer = undefined
    openRequesters.clear()
  }
  const clearCloseTimer = (): void => {
    if (closeTimer !== undefined) window.clearTimeout(closeTimer)
    closeTimer = undefined
  }
  const handleOpen = (owner: object = anonymousRequester): void => {
    clearCloseTimer()
    openRequesters.add(owner)
    if (openTimer !== undefined) return
    openTimer = window.setTimeout(() => {
      openTimer = undefined
      openRequesters.clear()
      open.value = true
    }, props.openDelay ?? 700)
  }
  const handleCancelOpen = (owner: object): void => {
    openRequesters.delete(owner)
    if (openRequesters.size === 0) clearOpenTimer()
  }
  const handleClose = (): void => {
    clearOpenTimer()
    if (hasSelectionRef.value || isPointerDownOnContentRef.value) return
    clearCloseTimer()
    closeTimer = window.setTimeout(() => {
      closeTimer = undefined
      open.value = false
    }, props.closeDelay ?? 300)
  }
  const handleDismiss = (): void => {
    clearOpenTimer()
    clearCloseTimer()
    if (open.value) open.value = false
  }
  watch(
    open,
    (isOpen) => {
      if (isOpen) {
        clearCloseTimer()
      } else {
        clearOpenTimer()
        hasSelectionRef.value = false
        isPointerDownOnContentRef.value = false
      }
    },
    { flush: 'sync' },
  )
  onBeforeUnmount(() => {
    clearOpenTimer()
    clearCloseTimer()
  })

  const context: HoverCardContextValue = {
    open,
    onOpenChange: (value) => {
      open.value = value
    },
    onOpen: handleOpen,
    onCancelOpen: handleCancelOpen,
    onClose: handleClose,
    onDismiss: handleDismiss,
    hasSelectionRef,
    isPointerDownOnContentRef,
    triggerElement,
    enableTouch,
  }

  return () => {
    const content =
      typeof props.children === 'function'
        ? props.children({ open: open.value })
        : props.children
    return createElement(HoverCardContext.Provider, {
      value: context,
      children: createElement(PopperRoot, { children: content }),
    })
  }
}, 'HoverCardRoot')
