import './indeterminate.scoped.css'
import { ref } from 'actview'
import {
  CheckboxIndicator,
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'

export default function CheckboxIndeterminate() {
  const value = ref<'indeterminate' | boolean>('indeterminate')

  return (
    <div class="rv-demo">
      <div class="rv-checkbox-row">
        <CheckboxRoot
          aria-label="选择全部项目"
          class="rv-checkbox"
          modelValue={value.value}
          onUpdateModelValue={(next) => {
            value.value = next as 'indeterminate' | boolean
          }}
        >
          <CheckboxIndicator class="rv-checkbox-indicator">
            {value.value === 'indeterminate' ? '–' : '✓'}
          </CheckboxIndicator>
        </CheckboxRoot>
        <span class="rv-checkbox-text">选择全部项目</span>
      </div>
      <p class="rv-muted">
        当前值：<code class="rv-code">{String(value.value)}</code>
      </p>
      <div class="rv-field">
        <button
          type="button"
          class="rv-button"
          onClick={() => {
            value.value = 'indeterminate'
          }}
        >
          恢复 indeterminate
        </button>
      </div>
    </div>
  )
}
