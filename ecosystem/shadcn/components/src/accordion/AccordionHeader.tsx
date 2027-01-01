import { AccordionHeader as RekaAccordionHeader } from '@actview/reka-ui/accordion'
import type { AccordionHeaderProps } from '@actview/reka-ui/accordion'

export function AccordionHeader(props: AccordionHeaderProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAccordionHeader
      {...rest}
      data-slot="accordion-header"
      class={['sd-accordion-header', className]}
    />
  )
}
