import './basic.scoped.css'
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@actview/reka-ui/alert-dialog'

export default function AlertDialogBasic() {
  return (
    <div class="rv-demo">
      <AlertDialogRoot>
        <AlertDialogTrigger class="rv-button rv-button-primary">
          删除项目
        </AlertDialogTrigger>
        <AlertDialogPortal>
          <AlertDialogOverlay class="rv-alert-overlay" />
          <AlertDialogContent class="rv-alert-card">
            <AlertDialogTitle class="rv-alert-title">
              确认删除项目？
            </AlertDialogTitle>
            <AlertDialogDescription class="rv-alert-description">
              删除后项目、分支和部署历史都将无法恢复。此操作需要你明确确认。
            </AlertDialogDescription>
            <div class="rv-alert-actions">
              <AlertDialogCancel class="rv-button">取消</AlertDialogCancel>
              <AlertDialogAction class="rv-button rv-button-primary">
                确认删除
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialogRoot>
      <p class="rv-muted">
        打开后初始焦点落在“取消”；点击遮罩不会关闭，按 Escape 可以请求关闭。
      </p>
    </div>
  )
}
