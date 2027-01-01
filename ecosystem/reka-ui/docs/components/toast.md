---
description: ActView 原生 Toast：Provider 队列、时长与暂停、Viewport、Portal、滑动关闭与 announce。
---

# Toast 通知 {#toast}

Toast 提供短暂的非阻塞通知：由 Provider 管理队列、计时与无障碍播报，Viewport 负责展示位置与快捷键。

:::demo 受控 Toast：点击按钮添加通知，悬停暂停，点击关闭
demo/toast/basic
:::

## 特性

- `ToastProvider` 提供默认 `duration`（5000）、`label`（'Notification'）、滑动配置、悬停/窗口失焦暂停、`limit` 与 `toastManager`。
- Toast 栈按最新优先排序（`useToastManager().toasts`）；超出 `limit` 的旧通知标记 `data-limited` 与 `inert` 而不是删除。
- 提供 `--reka-toast-index`、`--reka-toast-offset-y`、`--reka-toast-height` CSS 变量与 `data-status` / `data-expanded` / `data-state`。
- 计时优先级：`toast.status === 'loading'` → 无限 > `toast.duration` > Root `duration` > Provider `duration`；`0` 或 `Infinity` 表示持久。
- 悬停、焦点、窗口失焦、按下或滑动会暂停倒计时并保留剩余时间；`disableHoverPause` 与 `disableWindowBlurPause` 可关闭对应暂停。
- `ToastClose` / `ToastAction` 默认关闭通知；`closeOnClick`、`altText` 与 announce 排除规则。
- Escape 关闭当前 Toast（可 `preventDefault()`）；方向键/PageUp/PageDown 式滑动关闭（`swipeDirection`、`swipeThreshold`、可取消回调）。
- `ToastViewport` 提供 `role="region"`、`aria-label`、F8 热键与 Tab 循环/focus proxies；`ToastPortal` / `ToastPositioner`（Popper）/ `ToastArrow`。
- `createToastManager()` 可在组件外添加/关闭/更新通知；`useToastManager()` 在 Provider 内读取 `toasts` 与操作 API。
- 退出动画由 Presence 管理；SSR 不启动计时器/rAF/订阅。

## 安装与导入

```tsx
import {
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastRoot,
  ToastTitle,
  ToastViewport,
  createToastManager,
  useToastManager,
} from '@actview/reka-ui/toast'
```

## 结构

```tsx
const manager = createToastManager()

function ToastList() {
  const api = useToastManager()
  return (
    <ToastViewport>
      {api.toasts.value.map((toast) => (
        <ToastRoot key={toast.id} toast={toast}>
          <ToastTitle />
          <ToastDescription />
          <ToastClose>Close</ToastClose>
        </ToastRoot>
      ))}
    </ToastViewport>
  )
}

<button onClick={() => manager.add({ title: 'Saved' })}>Save</button>
<ToastProvider toastManager={manager}>
  <ToastList />
</ToastProvider>
```

## API 摘要

### ToastProvider

`label`、`duration`、`disableSwipe`、`swipeDirection`、`swipeThreshold`、`disableHoverPause`、`disableWindowBlurPause`、`limit`、`toastManager`。

### ToastRoot

`open`、`duration`、`type`（`'foreground' | 'background'`）、`toast`、`onOpenChange`、`onEscapeKeyDown`、`onPause`、`onResume`、`onSwipeStart/Move/Cancel/End`；函数 children 作用域 `{ open, remaining, duration }`。`ToastTitle` / `ToastDescription` / `ToastAction` 在 `toast` 存在时可省略 children 并使用 toast 数据。

### Viewport / Portal / Positioner / Arrow

- `ToastViewport`：默认 `<ol>`，`role="region"`，`aria-label="Notifications (F8)"`，`tabindex="-1"`，F8 聚焦。
- `ToastPortal`：Teleport，`disabled` 时内联。
- `ToastPositioner`：Popper 定位，支持 `side`、`sideOffset`、`align` 等；`ToastArrow` 对应箭头。

## 限制

- 当前上游版本没有 `severity` prop；只有 `type: 'foreground' | 'background'` 与 Toast 对象的 `status` / `data-status`。
- 上游没有 `useToast` 导出；请使用 `createToastManager` / `useToastManager`。
- `limit` 只标记并 `inert` 旧 Toast，不删除；需要隐藏请按 `data-limited` 样式处理。
- 嵌套层检测用 DOM 选择器近似本地层栈；announce 文本块以空格拼接而非多个文本节点。
- 未实现 `ConfigProvider` 全局继承；工具栏/视口定位依赖消费方布局。
