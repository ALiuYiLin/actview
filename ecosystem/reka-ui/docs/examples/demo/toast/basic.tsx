import './basic.scoped.css'
import { defineComponent } from 'actview'
import {
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
  createToastManager,
  useToastManager,
} from '@actview/reka-ui/toast'

const ToastList = defineComponent(function ToastList() {
  const api = useToastManager()
  return () => (
    <ToastViewport class="rv-toast-viewport">
      {api.toasts.value.map((toast) => (
        <ToastRoot
          key={toast.id}
          toast={toast}
          class="rv-toast-card"
        >
          <ToastTitle class="rv-toast-title" />
          <ToastDescription class="rv-toast-description" />
          <ToastClose class="rv-toast-close" aria-label="关闭通知">
            ×
          </ToastClose>
        </ToastRoot>
      ))}
    </ToastViewport>
  )
}, 'ToastList')

export default function ToastBasic() {
  const manager = createToastManager()

  return (
    <div class="rv-demo">
      <button
        class="rv-button rv-button-primary"
        onClick={() =>
          manager.add({
            title: '已保存',
            description: '所有更改已写入本地草稿。',
            duration: 0,
          })
        }
      >
        显示通知
      </button>
      <p class="rv-muted">
        通知停留在 Viewport 中；点击关闭按钮或按 Escape 可以关闭。
      </p>
      <ToastProvider toastManager={manager} duration={0}>
        <ToastList />
      </ToastProvider>
    </div>
  )
}
