import { computed, defineComponent } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'

export interface SeparatorProps extends PrimitiveProps {
  /** Visual orientation. Defaults to horizontal. */
  orientation?: 'horizontal' | 'vertical'
  /** Mark the separator as purely decorative and remove it from the a11y tree. */
  decorative?: boolean
}

export const Separator = defineComponent(function Separator(
  props: SeparatorProps,
) {
  const orientation = computed(() =>
    props.orientation === 'vertical' ? 'vertical' : 'horizontal',
  )

  return () => {
    const {
      as = 'div',
      asChild = false,
      orientation: _orientation,
      decorative = false,
      children,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        data-orientation={orientation.value}
        role={decorative ? 'none' : 'separator'}
        aria-orientation={
          !decorative && orientation.value === 'vertical'
            ? 'vertical'
            : undefined
        }
      >
        {children}
      </Primitive>
    )
  }
}, 'Separator')
