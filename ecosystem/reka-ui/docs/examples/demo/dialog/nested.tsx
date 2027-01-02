import './nested.scoped.css'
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

export default function DialogNested() {
  return (
    <div class="rv-demo">
      <DialogRoot>
        <DialogTrigger class="rv-button">打开外层对话框</DialogTrigger>
        <DialogPortal>
          <DialogOverlay class="rv-dialog-overlay" />
          <DialogContent class="rv-dialog-content">
            <DialogTitle class="rv-dialog-title">外层对话框</DialogTitle>
            <DialogDescription class="rv-dialog-description">
              内层打开时，Escape
              只关闭最上层；焦点、页面锁和辅助技术隐藏会逐层恢复。
            </DialogDescription>
            <div class="rv-field">
              <DialogRoot>
                <DialogTrigger class="rv-button rv-button-primary">
                  打开内层对话框
                </DialogTrigger>
                <DialogPortal>
                  <DialogOverlay class="rv-dialog-overlay" />
                  <DialogContent class="rv-dialog-content">
                    <DialogTitle class="rv-dialog-title">
                      内层对话框
                    </DialogTitle>
                    <DialogDescription class="rv-dialog-description">
                      关闭后焦点返回“打开内层对话框”，外层仍然保持打开。
                    </DialogDescription>
                    <div class="rv-dialog-actions">
                      <DialogClose class="rv-button rv-button-primary">
                        关闭内层
                      </DialogClose>
                    </div>
                  </DialogContent>
                </DialogPortal>
              </DialogRoot>
            </div>
            <div class="rv-dialog-actions">
              <DialogClose class="rv-button">关闭外层</DialogClose>
            </div>
          </DialogContent>
        </DialogPortal>
      </DialogRoot>
    </div>
  )
}
