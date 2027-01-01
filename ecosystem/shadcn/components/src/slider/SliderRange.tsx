import { SliderRange as RekaSliderRange } from '@actview/reka-ui/slider'
import type { SliderRangeProps } from '@actview/reka-ui/slider'

export function SliderRange(props: SliderRangeProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSliderRange
      {...rest}
      data-slot="slider-range"
      class={['sd-slider-range', className]}
    />
  )
}
