import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { TooltipArrow as RekaTooltipArrow, TooltipContent as RekaTooltipContent, TooltipPortal as RekaTooltipPortal, TooltipProvider as RekaTooltipProvider, TooltipRoot, TooltipTrigger as RekaTooltipTrigger } from '@actview/reka-ui/tooltip'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

export type {
  TooltipArrowProps,
  TooltipContentProps,
  TooltipPortalProps,
  TooltipProviderProps,
  TooltipRootProps as TooltipProps,
  TooltipTriggerProps,
} from '@actview/reka-ui/tooltip'
export const TooltipProvider = RekaTooltipProvider
export const TooltipPortal = RekaTooltipPortal
export const Tooltip = TooltipRoot
export const TooltipTrigger = styled(RekaTooltipTrigger, 'tooltip-trigger')
export const TooltipContent = styled(RekaTooltipContent, 'tooltip-content')
export const TooltipArrow = styled(RekaTooltipArrow, 'tooltip-arrow')
