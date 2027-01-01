import {
  defineComponent,
  onBeforeUnmount,
  ref,
} from 'actview'
import type { ReferenceElement } from '@floating-ui/dom'
import { usePopperAnchor } from '../internal/popper'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { usePopoverContext } from './context'

export interface PopoverAnchorProps extends PrimitiveProps {
  /** Element or virtual element used as the positioning anchor. */
  reference?: ReferenceElement
}

export const PopoverAnchor = defineComponent(function PopoverAnchor(
  props: PopoverAnchorProps,
) {
  const context = usePopoverContext('PopoverAnchor')
  context.hasCustomAnchor.value = true
  const elementRef = ref<HTMLElement | null>(null)
  usePopperAnchor(elementRef, () => props.reference)
  onBeforeUnmount(() => {
    context.hasCustomAnchor.value = false
  })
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
}, 'PopoverAnchor')
