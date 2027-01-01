import { ref } from 'actview'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  Button,
} from '@actview/shadcn'
import './basic.scoped.css'

export default function AlertDialogBasic() {
  const open = ref(false)

  return (
    <div class="sd-docs-demo">
      <div class="sd-docs-demo-row">
        <Button
          variant="destructive"
          onClick={() => {
            open.value = true
          }}
        >
          删除项目
        </Button>
      </div>
      <AlertDialog
        open={open.value}
        onOpenChange={(next: boolean) => {
          open.value = next
        }}
      >
        <AlertDialogPortal>
          <AlertDialogOverlay />
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>确认删除项目？</AlertDialogTitle>
              <AlertDialogDescription>
                此操作会永久删除项目及其中的所有文件，无法恢复。
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>取消</AlertDialogCancel>
              <AlertDialogAction>删除</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialog>
    </div>
  )
}
