import { ref } from 'actview'
import {
  Button,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetOverlay,
  SheetPortal,
  SheetTitle,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function SheetBasic() {
  const open = ref(false)

  return (
    <div class="sd-docs-demo">
      <div class="sd-docs-demo-row">
        <Button
          variant="outline"
          onClick={() => {
            open.value = true
          }}
        >
          打开右侧面板
        </Button>
      </div>
      <Sheet
        open={open.value}
        onOpenChange={(next: boolean) => {
          open.value = next
        }}
      >
        <SheetPortal>
          <SheetOverlay />
          <SheetContent side="right">
            <SheetHeader>
              <SheetTitle>编辑资料</SheetTitle>
              <SheetDescription>
                修改保存后会立即应用到当前账户。
              </SheetDescription>
            </SheetHeader>
            <div class="sd-docs-demo-field">
              <label for="sd-demo-sheet-name">显示名称</label>
              <input
                id="sd-demo-sheet-name"
                class="sd-input"
                defaultValue="Ada Lovelace"
              />
            </div>
            <SheetFooter>
              <SheetClose>取消</SheetClose>
              <Button
                onClick={() => {
                  open.value = false
                }}
              >
                保存更改
              </Button>
            </SheetFooter>
          </SheetContent>
        </SheetPortal>
      </Sheet>
    </div>
  )
}
