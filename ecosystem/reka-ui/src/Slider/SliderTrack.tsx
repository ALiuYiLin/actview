import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSliderRootContext } from './context'

export interface SliderTrackProps extends PrimitiveProps {}

export function SliderTrack(props: SliderTrackProps) {
  const {
    as = 'span',
    asChild = false,
    children,
    ...rest
  } = props
  const context = useSliderRootContext('SliderTrack')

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
