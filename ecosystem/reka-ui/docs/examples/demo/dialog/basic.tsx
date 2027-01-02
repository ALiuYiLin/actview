import './basic.scoped.css'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
} from '@actview/reka-ui/dialog'

export default function DialogBasic() {
  return (
    <div class="rv-demo">
      <DialogRoot>
        <DialogTrigger class="rv-button">打开对话框</DialogTrigger>
        <DialogPortal>
          <DialogOverlay class="rv-dialog-overlay" />
          <DialogContent class="rv-dialog-content">
            <DialogTitle class="rv-dialog-title">编辑个人资料</DialogTitle>
            <DialogDescription class="rv-dialog-description">
              修改会在保存后立即生效。按 Escape 或点击遮罩可以关闭。
            </DialogDescription>
            <div class="rv-field">
              <label for="rv-dialog-name">显示名称</label>
              <input
                id="rv-dialog-name"
                class="rv-input"
                defaultValue="ActView 用户"
              />
            </div>
            <div class="rv-dialog-actions">
              <DialogClose class="rv-button rv-button-ghost">取消</DialogClose>
              <DialogClose class="rv-button rv-button-primary">
                保存
              </DialogClose>
            </div>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    </div>
  )
}
