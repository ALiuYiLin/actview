import './basic.scoped.css'
import { ref } from 'actview'
import {
  RadioGroupIndicator,
  RadioGroupItem,
  RadioGroupRoot,
} from '@actview/reka-ui/radio-group'

const options = [
  { value: 'card', label: '信用卡' },
  { value: 'debit', label: '借记卡' },
  { value: 'mobile', label: '移动支付' },
]

export default function RadioGroupBasic() {
  const value = ref('card')

  return (
    <div class="rv-demo">
      <RadioGroupRoot
        modelValue={value.value}
        onUpdateModelValue={(next) => {
          value.value = String(next)
        }}
        orientation="vertical"
        aria-label="付款方式"
        class="rv-radio-group"
      >
        {options.map((option) => (
          <div class="rv-radio-row">
            <RadioGroupItem
              id={`rv-radio-${option.value}`}
              value={option.value}
              class="rv-radio-item"
            >
              <RadioGroupIndicator class="rv-radio-indicator" />
            </RadioGroupItem>
            <label for={`rv-radio-${option.value}`} class="rv-radio-label">
              {option.label}
            </label>
          </div>
        ))}
      </RadioGroupRoot>
      <p class="rv-muted">
        当前付款方式：<code class="rv-code">{value.value}</code>
      </p>
    </div>
  )
}
