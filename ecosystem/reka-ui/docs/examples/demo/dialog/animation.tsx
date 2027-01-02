import './animation.scoped.css'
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

export default function DialogAnimation() {
  return (
    <div class="rv-demo">
      <DialogRoot>
        <DialogTrigger class="rv-button">查看退出动画</DialogTrigger>
        <DialogPortal>
          <DialogOverlay class="rv-dialog-overlay" />
          <DialogContent class="rv-dialog-content rv-dialog-animated">
            <DialogTitle class="rv-dialog-title">
              带退出动画的对话框
            </DialogTitle>
            <DialogDescription class="rv-dialog-description">
              关闭时 data-state 先变为 closed。组件会等待 CSS animation
              结束后再卸载内容，并在此期间保持页面锁。
            </DialogDescription>
            <div class="rv-dialog-actions">
              <DialogClose class="rv-button rv-button-primary">
                关闭
              </DialogClose>
            </div>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    </div>
  )
}
