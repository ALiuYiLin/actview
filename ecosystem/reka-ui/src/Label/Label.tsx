import { defineComponent } from 'actview'
import { mergeEventHandlers } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface LabelProps extends PrimitiveProps {
  /** Id of the element this label is associated with. */
  for?: string
}

export const Label = defineComponent(function Label(props: LabelProps) {
  const handleMouseDown = (event: MouseEvent): void => {
    // Avoid selecting label text on a double click. Single clicks and custom
    // handlers that already prevented the event remain untouched.
    if (!event.defaultPrevented && event.detail > 1) event.preventDefault()
  }

  return () => {
    const {
      as = 'label',
      asChild = false,
      children,
      onMouseDown,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        onMouseDown={mergeEventHandlers(onMouseDown, handleMouseDown)}
      >
        {children}
      </Primitive>
    )
  }
}, 'Label')
