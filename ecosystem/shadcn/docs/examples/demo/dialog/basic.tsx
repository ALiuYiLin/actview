import { ref } from 'actview'
import { X } from '@actview/lucide'
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function DialogBasic() {
  const open = ref(false)
  const close = (): void => {
    open.value = false
  }

  return (
    <div class="sd-doc-dialog-demo">
      <p class="sd-doc-dialog-copy">
        这是一个受控对话框。打开后会自动聚焦第一个可操作元素，按 Escape
        或点击遮罩可以退出，关闭后焦点会回到触发按钮。
      </p>
      <div>
        <Button
          onClick={() => {
            open.value = true
          }}
        >
          打开对话框
        </Button>
      </div>

      <Dialog
        open={open.value}
        onOpenChange={(next: boolean) => {
          open.value = next
        }}
      >
        <DialogPortal>
          <DialogOverlay />
          <DialogContent>
            <div class="sd-doc-dialog-close">
              <Button
                variant="ghost"
                size="icon"
                aria-label="关闭对话框"
                onClick={close}
              >
                <X />
              </Button>
            </div>

            <DialogHeader>
              <DialogTitle>发布新版本</DialogTitle>
              <DialogDescription>
                发布后，所有工作区成员都会看到这次更新。
              </DialogDescription>
            </DialogHeader>

            <div class="sd-doc-dialog-form">
              <label for="sd-demo-release-name">版本名称</label>
              <input
                id="sd-demo-release-name"
                class="sd-doc-dialog-input"
                defaultValue="ActView UI 0.1"
              />
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={close}>
                取消
              </Button>
              <Button onClick={close}>确认发布</Button>
            </DialogFooter>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </div>
  )
}
