import './basic.scoped.css'
import { ref } from 'actview'
import {
  AutocompleteAnchor,
  AutocompleteContent,
  AutocompleteEmpty,
  AutocompleteInput,
  AutocompleteItem,
  AutocompleteItemIndicator,
  AutocompletePortal,
  AutocompleteRoot,
  AutocompleteTrigger,
  AutocompleteViewport,
} from '@actview/reka-ui/autocomplete'

const fruits = ['Apple', 'Apricot', 'Banana']

export default function AutocompleteBasic() {
  const value = ref('')

  return (
    <div class="rv-demo">
      <AutocompleteRoot
        modelValue={value.value}
        onUpdateModelValue={(next) => {
          value.value = next
        }}
      >
        <AutocompleteAnchor class="rv-autocomplete-anchor">
          <AutocompleteInput
            class="rv-autocomplete-input"
            placeholder="输入 A 试试"
          />
          <AutocompleteTrigger
            class="rv-autocomplete-trigger"
            aria-label="打开建议"
          >
            ▼
          </AutocompleteTrigger>
        </AutocompleteAnchor>
        <AutocompletePortal>
          <AutocompleteContent
            class="rv-autocomplete-content"
            position="popper"
            sideOffset={6}
            style={{ width: 'var(--reka-combobox-trigger-width)' }}
          >
            <AutocompleteViewport class="rv-autocomplete-viewport">
              {fruits.map((fruit) => (
                <AutocompleteItem
                  key={fruit}
                  value={fruit}
                  textValue={fruit}
                  class="rv-autocomplete-item"
                >
                  <AutocompleteItemIndicator class="rv-autocomplete-indicator">
                    ✓
                  </AutocompleteItemIndicator>
                  {fruit}
                </AutocompleteItem>
              ))}
              <AutocompleteEmpty class="rv-autocomplete-empty">
                没有匹配的建议
              </AutocompleteEmpty>
            </AutocompleteViewport>
          </AutocompleteContent>
        </AutocompletePortal>
      </AutocompleteRoot>
      <p class="rv-muted">
        当前值：<code class="rv-code">{value.value || '（空）'}</code>
      </p>
    </div>
  )
}
