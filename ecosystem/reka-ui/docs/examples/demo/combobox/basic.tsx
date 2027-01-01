import './basic.scoped.css'
import { ref } from 'actview'
import {
  ComboboxAnchor,
  ComboboxCancel,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxItemIndicator,
  ComboboxPortal,
  ComboboxRoot,
  ComboboxTrigger,
  ComboboxViewport,
} from '@actview/reka-ui/combobox'

const fruits = ['Apple', 'Banana', 'Cherry']

export default function ComboboxBasic() {
  const value = ref('Apple')

  return (
    <div class="rv-demo">
      <ComboboxRoot
        modelValue={value.value}
        onUpdateModelValue={(next) => {
          value.value = next ?? ''
        }}
      >
        <ComboboxAnchor class="rv-combobox-anchor">
          <ComboboxInput
            class="rv-combobox-input"
            placeholder="搜索水果"
          />
          <ComboboxTrigger class="rv-combobox-trigger" aria-label="打开列表">
            ▼
          </ComboboxTrigger>
          <ComboboxCancel class="rv-combobox-cancel" aria-label="清除">
            ×
          </ComboboxCancel>
        </ComboboxAnchor>
        <ComboboxPortal>
          <ComboboxContent
            class="rv-combobox-content"
            position="popper"
            sideOffset={6}
            style={{ width: 'var(--reka-combobox-trigger-width)' }}
          >
            <ComboboxViewport class="rv-combobox-viewport">
              {fruits.map((fruit) => (
                <ComboboxItem
                  key={fruit}
                  value={fruit}
                  textValue={fruit}
                  class="rv-combobox-item"
                >
                  <ComboboxItemIndicator class="rv-combobox-indicator">
                    ✓
                  </ComboboxItemIndicator>
                  {fruit}
                </ComboboxItem>
              ))}
              <ComboboxEmpty class="rv-combobox-empty">
                没有匹配的水果
              </ComboboxEmpty>
            </ComboboxViewport>
          </ComboboxContent>
        </ComboboxPortal>
      </ComboboxRoot>
      <p class="rv-muted">
        当前值：<code class="rv-code">{value.value || '（空）'}</code>
      </p>
    </div>
  )
}
