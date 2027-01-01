import {
  Slider,
  SliderRange,
  SliderThumb,
  SliderTrack,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function SliderBasic() {
  return (
    <div class="sd-docs-demo-slider">
      <Slider defaultValue={[60]} min={0} max={100} step={1}>
        <SliderTrack>
          <SliderRange />
          <SliderThumb aria-label="音量" />
        </SliderTrack>
      </Slider>
    </div>
  )
}
