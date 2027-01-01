import './basic.scoped.css'
import { ref } from 'actview'
import {
  SliderRange,
  SliderRoot,
  SliderThumb,
  SliderTrack,
} from '@actview/reka-ui/slider'

export default function SliderBasic() {
  const value = ref<number[]>([40])

  return (
    <div class="rv-demo">
      <SliderRoot
        class="rv-slider-root"
        min={0}
        max={100}
        step={5}
        name="volume"
        modelValue={value.value}
        onUpdateModelValue={(next) => {
          value.value = next ?? [0]
        }}
      >
        <SliderTrack class="rv-slider-track">
          <SliderRange class="rv-slider-range" />
          <SliderThumb class="rv-slider-thumb" aria-label="音量" />
        </SliderTrack>
      </SliderRoot>
      <p class="rv-muted">
        当前值：<code class="rv-code">{value.value[0]}</code>
      </p>
    </div>
  )
}
