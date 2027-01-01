import { SliderRoot as RekaSlider } from '@actview/reka-ui/slider'
import type { SliderRootProps } from '@actview/reka-ui/slider'

export function Slider(props: SliderRootProps) {
  const { class: className, ...rest } = props
  return (
    <RekaSlider
      {...rest}
      data-slot="slider"
      class={['sd-slider', className]}
    />
  )
}
