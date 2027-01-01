import './basic.scoped.css'
import { ref } from 'actview'
import {
  CheckboxIndicator,
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'

export default function CheckboxBasic() {
  const accepted = ref(false)

  return (
    <div class="rv-demo">
      <div class="rv-checkbox-row">
        <CheckboxRoot
          aria-label="接受服务条款"
          class="rv-checkbox"
          modelValue={accepted.value}
          onUpdateModelValue={(next) => {
            accepted.value = next === true
          }}
        >
          <CheckboxIndicator class="rv-checkbox-indicator">✓</CheckboxIndicator>
        </CheckboxRoot>
        <span class="rv-checkbox-text">接受服务条款</span>
      </div>
      <p class="rv-muted">
        当前 modelValue：
        <code class="rv-code">{String(accepted.value)}</code>
      </p>
    </div>
  )
}
