import { defineComponent, ref } from 'actview'
import type { ReferenceElement } from '@floating-ui/dom'
import { usePopperAnchor } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface ComboboxAnchorProps extends PrimitiveProps {
  reference?: ReferenceElement
}

export const ComboboxAnchor = defineComponent(function ComboboxAnchor(
  props: ComboboxAnchorProps,
) {
  const elementRef = ref<HTMLElement | null>(null)
  usePopperAnchor(elementRef, () => props.reference)
  return () => {
    const {
      as = 'div',
      asChild = false,
      reference: _reference,
      children,
      ...rest
    } = props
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
}, 'ComboboxAnchor')
