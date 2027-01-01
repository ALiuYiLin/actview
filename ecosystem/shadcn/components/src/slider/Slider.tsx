import { defineComponent } from 'actview'
import { createElement } from '@actview/jsx'
import type { ClassValue, Component, ComponentFunction } from '@actview/jsx'
import { SliderRange as RekaSliderRange, SliderRoot, SliderThumb as RekaSliderThumb, SliderTrack as RekaSliderTrack } from '@actview/reka-ui/slider'

function styled<P extends Record<string, any>>(base: ComponentFunction<P> | Component<P>, slot: string) {
  return defineComponent(function StyledPart(props: P) {
    return () => {
      const { class: className, ...rest } = props as P & { class?: ClassValue }
      return createElement(base, {
        ...rest,
        'data-slot': slot,
        class: ['sd-' + slot, className],
      })
    }
  }, slot)
}

export type {
  SliderRangeProps,
  SliderRootProps as SliderProps,
  SliderThumbProps,
  SliderTrackProps,
} from '@actview/reka-ui/slider'
export const Slider = styled(SliderRoot, 'slider')
export const SliderTrack = styled(RekaSliderTrack, 'slider-track')
export const SliderRange = styled(RekaSliderRange, 'slider-range')
export const SliderThumb = styled(RekaSliderThumb, 'slider-thumb')
