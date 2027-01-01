import { defineComponent } from 'actview'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSliderRootContext } from './context'

export interface SliderTrackProps extends PrimitiveProps {}

export const SliderTrack = defineComponent(function SliderTrack(
  props: SliderTrackProps,
) {
  const context = useSliderRootContext('SliderTrack')

  return () => {
    const {
      as = 'span',
      asChild = false,
      children,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        data-disabled={context.disabled.value ? '' : undefined}
        data-orientation={context.orientation.value}
      >
        {children}
      </Primitive>
    )
  }
}, 'SliderTrack')
