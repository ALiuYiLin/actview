import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { HoverCardArrow as RekaHoverCardArrow, HoverCardContent as RekaHoverCardContent, HoverCardPortal as RekaHoverCardPortal, HoverCardRoot, HoverCardTrigger as RekaHoverCardTrigger } from '@actview/reka-ui/hover-card'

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
  HoverCardArrowProps,
  HoverCardContentProps,
  HoverCardPortalProps,
  HoverCardRootProps as HoverCardProps,
  HoverCardTriggerProps,
} from '@actview/reka-ui/hover-card'
export const HoverCard = HoverCardRoot
export const HoverCardPortal = RekaHoverCardPortal
export const HoverCardTrigger = styled(RekaHoverCardTrigger, 'hover-card-trigger')
export const HoverCardContent = styled(RekaHoverCardContent, 'hover-card-content')
export const HoverCardArrow = styled(RekaHoverCardArrow, 'hover-card-arrow')
