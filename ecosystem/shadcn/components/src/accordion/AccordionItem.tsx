import { AccordionItem as RekaAccordionItem } from '@actview/reka-ui/accordion'
import type { AccordionItemProps } from '@actview/reka-ui/accordion'

export function AccordionItem(props: AccordionItemProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAccordionItem
      {...rest}
      data-slot="accordion-item"
      class={['sd-accordion-item', className]}
    />
  )
}
