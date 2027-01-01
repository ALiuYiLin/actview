import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { CollapsibleContent as RekaCollapsibleContent, CollapsibleRoot, CollapsibleTrigger as RekaCollapsibleTrigger } from '@actview/reka-ui/collapsible'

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
  CollapsibleContentProps,
  CollapsibleRootProps as CollapsibleProps,
  CollapsibleTriggerProps,
} from '@actview/reka-ui/collapsible'
export const Collapsible = styled(CollapsibleRoot, 'collapsible')
export const CollapsibleTrigger = styled(RekaCollapsibleTrigger, 'collapsible-trigger')
export const CollapsibleContent = styled(RekaCollapsibleContent, 'collapsible-content')
