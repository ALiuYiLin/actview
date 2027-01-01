import { computed, defineComponent } from 'actview'
import { mergeStyle } from '../internal/merge'
import { Primitive } from '../internal/primitive'
import type { PrimitiveProps } from '../internal/primitive'
import { useSliderRootContext } from './context'
import {
  convertValueToPercentage,
  getSliderOrientationInfo,
} from './utils'

export interface SliderRangeProps extends PrimitiveProps {}

export const SliderRange = defineComponent(function SliderRange(
  props: SliderRangeProps,
) {
  const context = useSliderRootContext('SliderRange')
  const info = computed(() =>
    getSliderOrientationInfo(
      context.orientation.value,
      context.dir.value,
      context.inverted.value,
    ),
  )
  const percentages = computed(() =>
    context.currentModelValue.value.map((value) =>
      convertValueToPercentage(value, context.min.value, context.max.value),
    ),
  )
  const offsetStart = computed(() =>
    context.currentModelValue.value.length > 1
      ? Math.min(...percentages.value)
      : 0,
  )
  const offsetEnd = computed(() =>
    100 - Math.max(...percentages.value, 0),
  )

  return () => {
    const {
      as = 'span',
      asChild = false,
      children,
      style,
      ...rest
    } = props
    return (
      <Primitive
        {...rest}
        as={as}
        asChild={asChild}
        data-disabled={context.disabled.value ? '' : undefined}
        data-orientation={context.orientation.value}
        style={mergeStyle(style, {
          [info.value.startEdge]: `${offsetStart.value}%`,
          [info.value.endEdge]: `${offsetEnd.value}%`,
        })}
      >
        {children}
      </Primitive>
    )
  }
}, 'SliderRange')
