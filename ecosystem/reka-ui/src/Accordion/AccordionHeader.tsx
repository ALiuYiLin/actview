import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import {
  useAccordionItemContext,
  useAccordionRootContext,
} from './context'

export interface AccordionHeaderProps extends PrimitiveProps {}

export function AccordionHeader(props: AccordionHeaderProps) {
  const { as = 'h3', asChild = false, children, ...rest } = props
  const root = useAccordionRootContext('AccordionHeader')
  const item = useAccordionItemContext('AccordionHeader')
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      data-state={item.open.value ? 'open' : 'closed'}
      data-disabled={item.disabled.value ? '' : undefined}
      data-orientation={root.orientation.value}
    >
      {children}
    </Primitive>
  )
}
