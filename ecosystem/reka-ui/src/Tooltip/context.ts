import { createContext, useContext } from 'actview'
import type { ComputedRef, Ref } from 'actview'
import type { TooltipContentProps } from './TooltipContent'

export type TooltipState = 'closed' | 'delayed-open' | 'instant-open'

export interface TooltipProviderContextValue {
  isOpenDelayed: Ref<boolean>
  delayDuration: ComputedRef<number>
  onOpen: () => void
  onClose: () => void
  disableHoverableContent: ComputedRef<boolean>
  disableClosingTrigger: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  ignoreNonKeyboardFocus: ComputedRef<boolean>
  content: ComputedRef<TooltipContentProps | undefined>
}

export const TooltipProviderContext =
  createContext<TooltipProviderContextValue | null>(null)

export function useTooltipProviderContext(
  name = 'TooltipProvider',
): TooltipProviderContextValue {
  const context = useContext(TooltipProviderContext)
  if (!context) {
    throw new Error(
      `[reka-ui] ${name} must be used inside TooltipProvider.`,
    )
  }
  return context
}

export interface TooltipContextValue {
  openEventId: symbol
  contentId: Ref<string>
  open: ComputedRef<boolean>
  stateAttribute: ComputedRef<TooltipState>
  trigger: Ref<HTMLElement | null>
  onTriggerChange: (element: HTMLElement | null) => void
  onTriggerEnter: () => void
  onTriggerLeave: () => void
  onContentEnter: () => void
  onContentLeave: () => void
  onOpen: () => void
  onClose: () => void
  disableHoverableContent: ComputedRef<boolean>
  disableClosingTrigger: ComputedRef<boolean>
  disabled: ComputedRef<boolean>
  ignoreNonKeyboardFocus: ComputedRef<boolean>
  generatedContentId: string
}

export const TooltipContext = createContext<TooltipContextValue | null>(null)

export function useTooltipContext(
  name = 'Tooltip',
): TooltipContextValue {
  const context = useContext(TooltipContext)
  if (!context) {
    throw new Error(`[reka-ui] ${name} must be used inside TooltipRoot.`)
  }
  return context
}
