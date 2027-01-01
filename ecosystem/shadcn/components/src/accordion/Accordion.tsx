import { AccordionRoot as RekaAccordionRoot } from '@actview/reka-ui/accordion'
import type { AccordionRootProps } from '@actview/reka-ui/accordion'

export function Accordion(props: AccordionRootProps) {
  const { class: className, ...rest } = props
  return (
    <RekaAccordionRoot
      {...rest}
      data-slot="accordion"
      class={['sd-accordion', className]}
    />
  )
}
