import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { AccordionContent as RekaAccordionContent, AccordionHeader as RekaAccordionHeader, AccordionItem as RekaAccordionItem, AccordionRoot, AccordionTrigger as RekaAccordionTrigger } from '@actview/reka-ui/accordion'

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
  AccordionContentProps,
  AccordionHeaderProps,
  AccordionItemProps,
  AccordionRootProps as AccordionProps,
  AccordionTriggerProps,
} from '@actview/reka-ui/accordion'
export const Accordion = styled(AccordionRoot, 'accordion')
export const AccordionItem = styled(RekaAccordionItem, 'accordion-item')
export const AccordionHeader = styled(RekaAccordionHeader, 'accordion-header')
export const AccordionTrigger = styled(RekaAccordionTrigger, 'accordion-trigger')
export const AccordionContent = styled(RekaAccordionContent, 'accordion-content')
