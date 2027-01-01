import { AccordionTrigger as RekaAccordionTrigger } from '@actview/reka-ui/accordion'
import type { AccordionTriggerProps } from '@actview/reka-ui/accordion'

export function AccordionTrigger(props: AccordionTriggerProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAccordionTrigger
      {...rest}
      data-slot="accordion-trigger"
      class={['sd-accordion-trigger', className]}
    />
  )
}
