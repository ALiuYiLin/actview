import './basic.scoped.css'
import { ref } from 'actview'
import {
  ToggleGroupItem,
  ToggleGroupRoot,
} from '@actview/reka-ui/toggle-group'

export default function ToggleGroupBasic() {
  const align = ref<string | undefined>('left')

  return (
    <div class="rv-demo">
      <ToggleGroupRoot
        type="single"
        modelValue={align.value}
        onUpdateModelValue={(next) => {
          align.value = typeof next === 'string' ? next : undefined
        }}
        orientation="horizontal"
        aria-label="文本对齐"
        class="rv-toggle-group"
      >
        <ToggleGroupItem value="left" class="rv-toggle-group-item">
          左对齐
        </ToggleGroupItem>
        <ToggleGroupItem value="center" class="rv-toggle-group-item">
          居中
        </ToggleGroupItem>
        <ToggleGroupItem value="right" class="rv-toggle-group-item">
          右对齐
        </ToggleGroupItem>
      </ToggleGroupRoot>
      <p class="rv-muted">
        当前对齐：
        <code class="rv-code">{align.value ?? '未选择'}</code>
      </p>
    </div>
  )
}
