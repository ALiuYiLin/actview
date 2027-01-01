import './basic.scoped.css'
import { ref } from 'actview'
import {
  ProgressIndicator,
  ProgressRoot,
} from '@actview/reka-ui/progress'

export default function ProgressDemo() {
  const value = ref(40)

  return (
    <div class="rv-demo">
      <ProgressRoot
        modelValue={value.value}
        max={100}
        aria-label="上传进度"
        class="rv-progress-track"
      >
        <ProgressIndicator
          class="rv-progress-indicator"
          style={{ width: `${value.value}%` }}
        />
      </ProgressRoot>
      <div class="rv-progress-controls">
        <button
          type="button"
          class="rv-button"
          onClick={() => {
            value.value = Math.max(0, value.value - 10)
          }}
        >
          −10
        </button>
        <span class="rv-muted">
          {value.value}% · {value.value === 100 ? 'complete' : 'loading'}
        </span>
        <button
          type="button"
          class="rv-button"
          onClick={() => {
            value.value = Math.min(100, value.value + 10)
          }}
        >
          +10
        </button>
      </div>
    </div>
  )
}
