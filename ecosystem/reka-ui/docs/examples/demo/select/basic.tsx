import './basic.scoped.css'
import { ref } from 'actview'
import {
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from '@actview/reka-ui/select'

const fruits = ['Apple', 'Banana', 'Cherry']

export default function SelectBasic() {
  const value = ref('Apple')

  return (
    <div class="rv-demo">
      <SelectRoot
        modelValue={value.value}
        onUpdateModelValue={(next) => {
          value.value = next ?? ''
        }}
      >
        <SelectTrigger class="rv-select-trigger">
          <SelectValue placeholder="选择一个水果" />
        </SelectTrigger>
        <SelectPortal>
          <SelectContent
            class="rv-select-content"
            position="popper"
            sideOffset={6}
          >
            <SelectViewport class="rv-select-viewport">
              {fruits.map((fruit) => (
                <SelectItem
                  key={fruit}
                  value={fruit}
                  class="rv-select-item"
                >
                  <SelectItemText>{fruit}</SelectItemText>
                  <SelectItemIndicator class="rv-select-indicator">
                    ✓
                  </SelectItemIndicator>
                </SelectItem>
              ))}
            </SelectViewport>
          </SelectContent>
        </SelectPortal>
      </SelectRoot>
      <p class="rv-muted">
        当前值：<code class="rv-code">{value.value || '（空）'}</code>
      </p>
    </div>
  )
}
