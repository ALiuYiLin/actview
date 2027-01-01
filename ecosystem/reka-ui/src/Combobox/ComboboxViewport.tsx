import { defineComponent } from 'actview'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface ComboboxViewportProps extends PrimitiveProps {
  nonce?: string
}

export const ComboboxViewport = defineComponent(function ComboboxViewport(
  props: ComboboxViewportProps,
) {
  return () => {
    const {
      as = 'div',
      asChild = false,
      nonce: _nonce,
      children,
      style,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        data-reka-combobox-viewport=""
        role="presentation"
        style={mergeStyle(style, {
          position: 'relative',
          flex: 1,
          overflow: 'auto',
        })}
      >
        {children}
      </Primitive>
    )
  }
}, 'ComboboxViewport')
