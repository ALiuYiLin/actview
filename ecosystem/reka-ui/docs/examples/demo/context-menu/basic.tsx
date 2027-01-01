import './basic.scoped.css'
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from '@actview/reka-ui/context-menu'

export default function ContextMenuBasic() {
  return (
    <div class="rv-demo">
      <ContextMenuRoot>
        <ContextMenuTrigger class="rv-context-area">
          在此区域右键点击（或按菜单键）
        </ContextMenuTrigger>
        <ContextMenuPortal>
          <ContextMenuContent class="rv-context-content">
            <ContextMenuItem class="rv-context-item">
              复制
            </ContextMenuItem>
            <ContextMenuItem class="rv-context-item">
              粘贴
            </ContextMenuItem>
            <ContextMenuSeparator class="rv-context-separator" />
            <ContextMenuItem class="rv-context-item" disabled>
              删除
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenuPortal>
      </ContextMenuRoot>
    </div>
  )
}
