import './basic.scoped.css'
import { ref } from 'actview'
import {
  ListboxContent,
  ListboxItem,
  ListboxItemIndicator,
  ListboxRoot,
} from '@actview/reka-ui/listbox'

const fruits = ['Apple', 'Banana', 'Cherry']

export default function ListboxBasic() {
  const selected = ref<string[]>(['Apple'])

  return (
    <div class="rv-demo">
      <ListboxRoot
        class="rv-listbox"
        multiple
        defaultValue={['Apple']}
        onUpdateModelValue={(next) => {
          selected.value = Array.isArray(next) ? next : []
        }}
      >
        <ListboxContent class="rv-listbox-content" aria-label="Fruits">
          {fruits.map((fruit) => (
            <ListboxItem
              key={fruit}
              value={fruit}
              class="rv-listbox-item"
            >
              <ListboxItemIndicator class="rv-listbox-indicator">
                ✓
              </ListboxItemIndicator>
              <span>{fruit}</span>
            </ListboxItem>
          ))}
        </ListboxContent>
      </ListboxRoot>
      <p class="rv-muted">
        当前选择：
        <code class="rv-code">
          {selected.value.join(', ') || '（无）'}
        </code>
      </p>
    </div>
  )
}
