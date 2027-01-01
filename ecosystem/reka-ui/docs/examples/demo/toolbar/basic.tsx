import './basic.scoped.css'
import { ref } from 'actview'
import {
  ToolbarButton,
  ToolbarLink,
  ToolbarRoot,
  ToolbarSeparator,
  ToolbarToggleGroup,
  ToolbarToggleItem,
} from '@actview/reka-ui/toolbar'

export default function ToolbarBasic() {
  const align = ref<string | undefined>('left')
  const clicks = ref(0)

  return (
    <div class="rv-demo" id="toolbar-demo">
      <ToolbarRoot aria-label="文本编辑器" class="rv-toolbar">
        <ToolbarButton
          aria-label="模拟加粗操作"
          class="rv-toolbar-button"
          onClick={() => {
            clicks.value += 1
          }}
        >
          B
        </ToolbarButton>
        <ToolbarSeparator class="rv-toolbar-separator" />
        <ToolbarToggleGroup
          type="single"
          modelValue={align.value}
          onUpdateModelValue={(next) => {
            align.value = typeof next === 'string' ? next : undefined
          }}
          aria-label="对齐方式"
        >
          <ToolbarToggleItem value="left" class="rv-toolbar-button">
            左
          </ToolbarToggleItem>
          <ToolbarToggleItem value="center" class="rv-toolbar-button">
            中
          </ToolbarToggleItem>
          <ToolbarToggleItem value="right" class="rv-toolbar-button">
            右
          </ToolbarToggleItem>
        </ToolbarToggleGroup>
        <ToolbarSeparator class="rv-toolbar-separator" />
        <ToolbarLink href="#toolbar-demo" class="rv-toolbar-link">
          帮助
        </ToolbarLink>
      </ToolbarRoot>
      <p class="rv-muted">
        对齐：<code class="rv-code">{align.value ?? '未选择'}</code>
        ，加粗按钮点击 <strong>{clicks.value}</strong> 次。
      </p>
    </div>
  )
}
