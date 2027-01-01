import './custom-values.scoped.css'
import { ref } from 'actview'
import {
  CheckboxIndicator,
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'

export default function CheckboxCustomValues() {
  const enabled = ref<'yes' | 'no'>('no')

  return (
    <div class="rv-demo">
      <div class="rv-checkbox-row">
        <CheckboxRoot
          aria-label="启用邮件通知"
          class="rv-checkbox"
          modelValue={enabled.value}
          trueValue="yes"
          falseValue="no"
          onUpdateModelValue={(next) => {
            if (next === 'yes' || next === 'no') enabled.value = next
          }}
        >
          <CheckboxIndicator class="rv-checkbox-indicator">✓</CheckboxIndicator>
        </CheckboxRoot>
        <span class="rv-checkbox-text">启用邮件通知</span>
      </div>
      <p class="rv-muted">
        当前提交值：<code class="rv-code">{enabled.value}</code>
      </p>
    </div>
  )
}
