import { SliderTrack as RekaSliderTrack } from '@actview/reka-ui/slider'
import type { SliderTrackProps } from '@actview/reka-ui/slider'

export function SliderTrack(props: SliderTrackProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSliderTrack
      {...rest}
      data-slot="slider-track"
      class={['sd-slider-track', className]}
    />
  )
}
