---
description: ActView shadcn 最小验证包中的 Dialog 组件，复用 Reka UI 的焦点与关闭行为，由主题包提供外观。
---

# Dialog 对话框

Dialog 只负责组合结构和稳定钩子；模态焦点、Escape、遮罩、滚动锁、退出等待和焦点恢复由 `@actview/reka-ui` 提供，外观由主题包的组件 CSS 提供。

:::demo 受控对话框：点击遮罩、按 Escape 或点击关闭按钮均可关闭，关闭后焦点返回触发按钮
demo/dialog/basic
:::

## 用法

```tsx
import { ref } from 'actview'
import {
  Button,
  Dialog,
  DialogContent,
  DialogPortal,
  DialogTitle,
} from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'

export function Example() {
  const open = ref(false)
  return (
    <>
      <Button onClick={() => { open.value = true }}>打开</Button>
      <Dialog
        open={open.value}
        onOpenChange={(next: boolean) => { open.value = next }}
      >
        <DialogPortal>
          <DialogContent>
            <DialogTitle>标题</DialogTitle>
          </DialogContent>
        </DialogPortal>
      </Dialog>
    </>
  )
}
```

## 导出

- 外观封装：`DialogContent`、`DialogOverlay`、`DialogHeader`、`DialogTitle`、`DialogDescription`、`DialogFooter`。
- 复用 Reka：`Dialog`（DialogRoot 别名）、`DialogPortal`、`DialogTrigger`、`DialogClose`。

当前最小示例使用受控 `open` 和 `onOpenChange` 关闭。`DialogTrigger` 复用 Reka 的 `asChild`，现可包裹单个原生元素或本包的 `Button`，属性会合并到 `Button` 渲染出的根元素；`Button` 自身仍未实现 `asChild`。组件没有引入 Tailwind 动画类，退出动画由主题 CSS 中的 `data-state` 选择器和 transition 完成。
