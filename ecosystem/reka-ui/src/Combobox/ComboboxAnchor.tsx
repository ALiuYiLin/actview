import { ref } from 'actview'
import type { ReferenceElement } from '@floating-ui/dom'
import { usePopperAnchor } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface ComboboxAnchorProps extends PrimitiveProps {
  reference?: ReferenceElement
}

export function ComboboxAnchor(props: ComboboxAnchorProps) {
  const {
    as = 'div',
    asChild = false,
    reference,
    children,
    ...rest
  } = props
  const elementRef = ref<HTMLElement | null>(null)
  usePopperAnchor(elementRef, () => reference)
  return (
    <Primitive
      {...rest}
      as={as}
      asChild={asChild}
      elementRef={elementRef}
    >
      {children}
    </Primitive>
  )
}
