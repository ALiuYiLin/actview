import { defineComponent } from 'actview'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { VISUALLY_HIDDEN_STYLE } from '../internal/visuallyHidden'

export interface VisuallyHiddenProps extends PrimitiveProps {
  /**
   * `focusable` keeps the node in the accessibility tree and tab order.
   * `fully-hidden` also sets aria-hidden, data-hidden and tabindex=-1.
   */
  feature?: 'focusable' | 'fully-hidden'
}

export const VisuallyHidden = defineComponent(function VisuallyHidden(
  props: VisuallyHiddenProps,
) {
  return () => {
    const {
      as = 'span',
      asChild = false,
      feature = 'focusable',
      children,
      style,
      ...rest
    } = props
    const attrs: Record<string, any> = {
      ...rest,
      style: mergeStyle(style, VISUALLY_HIDDEN_STYLE),
    }
    const removedFromAT =
      feature === 'fully-hidden' || String(attrs['aria-hidden']) === 'true'
    if (
      removedFromAT &&
      attrs['aria-label'] === undefined &&
      typeof attrs.name === 'string' &&
      attrs.name
    ) {
      attrs['aria-label'] = attrs.name
    }
    if (feature === 'fully-hidden') {
      attrs['aria-hidden'] = 'true'
      attrs['data-hidden'] = ''
      attrs.tabIndex = -1
    }
    return (
      <Primitive {...attrs} as={as} asChild={asChild}>
        {children}
      </Primitive>
    )
  }
}, 'VisuallyHidden')
