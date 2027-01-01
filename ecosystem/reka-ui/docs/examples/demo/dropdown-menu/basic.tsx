import './basic.scoped.css'
import { ref } from 'actview'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@actview/reka-ui/dropdown-menu'

export default function DropdownMenuBasic() {
  const showGrid = ref(true)

  return (
    <div class="rv-demo">
      <DropdownMenuRoot>
        <DropdownMenuTrigger class="rv-menu-trigger">
          项目操作
        </DropdownMenuTrigger>
        <DropdownMenuPortal>
          <DropdownMenuContent
            class="rv-menu-content"
            align="start"
            sideOffset={6}
          >
            <DropdownMenuLabel class="rv-menu-label">
              项目
            </DropdownMenuLabel>
            <DropdownMenuItem class="rv-menu-item">
              重命名
            </DropdownMenuItem>
            <DropdownMenuItem class="rv-menu-item">
              复制链接
            </DropdownMenuItem>
            <DropdownMenuSeparator class="rv-menu-separator" />
            <DropdownMenuCheckboxItem
              class="rv-menu-item"
              modelValue={showGrid.value}
              onUpdateModelValue={(next) => {
                showGrid.value = next
              }}
            >
              显示网格
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenuRoot>
      <p class="rv-muted">
        显示网格：<code class="rv-code">{String(showGrid.value)}</code>
      </p>
    </div>
  )
}
