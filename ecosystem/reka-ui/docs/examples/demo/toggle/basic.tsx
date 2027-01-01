import './basic.scoped.css'
import { ref } from 'actview'
import { Toggle } from '@actview/reka-ui/toggle'

export default function ToggleDemo() {
  const bold = ref(false)

  return (
    <div class="rv-demo">
      <div class="rv-toggle-row">
        <Toggle
          aria-label="加粗"
          class="rv-button rv-toggle"
          modelValue={bold.value}
          onUpdateModelValue={(next) => {
            bold.value = next
          }}
        >
          <strong>B</strong>
          加粗
        </Toggle>
        <span class="rv-muted">
          当前状态：<code class="rv-code">{bold.value ? 'on' : 'off'}</code>
        </span>
      </div>
    </div>
  )
}
