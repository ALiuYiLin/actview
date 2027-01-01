import { AccordionContent as RekaAccordionContent } from '@actview/reka-ui/accordion'
import type { AccordionContentProps } from '@actview/reka-ui/accordion'

export function AccordionContent(props: AccordionContentProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAccordionContent
      {...rest}
      data-slot="accordion-content"
      class={['sd-accordion-content', className]}
    />
  )
}
