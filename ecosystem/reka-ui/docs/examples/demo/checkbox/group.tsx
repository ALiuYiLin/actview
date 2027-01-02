import './group.scoped.css'
import { ref } from 'actview'
import {
  CheckboxGroupRoot,
  CheckboxIndicator,
  CheckboxRoot,
} from '@actview/reka-ui/checkbox'

const values = ['email', 'sms', 'push']

export default function CheckboxGroupBasic() {
  const selected = ref(['email'])

  return (
    <div class="rv-demo">
      <fieldset class="rv-checkbox-fieldset">
        <legend class="rv-checkbox-legend">通知方式</legend>
        <CheckboxGroupRoot
          modelValue={selected.value}
          onUpdateModelValue={(next) => {
            selected.value = next
          }}
          allValues={values}
          orientation="vertical"
          class="rv-checkbox-group"
        >
          <div class="rv-checkbox-group-row">
            <CheckboxRoot
              parent
              id="notify-all"
              aria-label="全选通知"
              class="rv-checkbox"
            >
              {({ state }) => (
                <CheckboxIndicator class="rv-checkbox-indicator">
                  {state === 'indeterminate' ? '−' : '✓'}
                </CheckboxIndicator>
              )}
            </CheckboxRoot>
            <label for="notify-all" class="rv-checkbox-label">
              全选通知
            </label>
          </div>
          <div class="rv-checkbox-group-row">
            <CheckboxRoot
              value="email"
              id="notify-email"
              aria-label="邮件"
              class="rv-checkbox"
            >
              <CheckboxIndicator class="rv-checkbox-indicator">
                ✓
              </CheckboxIndicator>
            </CheckboxRoot>
            <label for="notify-email" class="rv-checkbox-label">
              邮件摘要
            </label>
          </div>
          <div class="rv-checkbox-group-row">
            <CheckboxRoot
              value="sms"
              id="notify-sms"
              aria-label="短信"
              class="rv-checkbox"
            >
              <CheckboxIndicator class="rv-checkbox-indicator">
                ✓
              </CheckboxIndicator>
            </CheckboxRoot>
            <label for="notify-sms" class="rv-checkbox-label">
              短信提醒
            </label>
          </div>
          <div class="rv-checkbox-group-row">
            <CheckboxRoot
              value="push"
              id="notify-push"
              aria-label="推送"
              class="rv-checkbox"
            >
              <CheckboxIndicator class="rv-checkbox-indicator">
                ✓
              </CheckboxIndicator>
            </CheckboxRoot>
            <label for="notify-push" class="rv-checkbox-label">
              应用内推送
            </label>
          </div>
        </CheckboxGroupRoot>
      </fieldset>
      <p class="rv-muted">
        已选择：<code class="rv-code">{selected.value.join('、') || '无'}</code>
      </p>
    </div>
  )
}
