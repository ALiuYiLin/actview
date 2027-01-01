import { SliderThumb as RekaSliderThumb } from '@actview/reka-ui/slider'
import type { SliderThumbProps } from '@actview/reka-ui/slider'

export function SliderThumb(props: SliderThumbProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSliderThumb
      {...rest}
      data-slot="slider-thumb"
      class={['sd-slider-thumb', className]}
    />
  )
}
