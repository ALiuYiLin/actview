# @actview/reka-ui

ActView 原生无障碍 UI 基础组件，移植自 [Reka UI](https://github.com/unovue/reka-ui)。

当前版本是 **P1 核心切片（0.1.0）**：包含 Dialog、Tabs、Checkbox 三个组件族的已验证部分，不包含样式。完整移植范围与阶段见仓库中的 `docs/plans/reka-ui-port.md`。

## 安装

```bash
pnpm add @actview/reka-ui actview @actview/jsx
```

`actview` 与 `@actview/jsx` 是 peer 依赖。包只提供 ESM 和 TypeScript 声明，不包含 Vue 运行时或 SFC 编译器。

## Dialog

```tsx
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

export function DeleteDialog() {
  return (
    <DialogRoot>
      <DialogTrigger>Delete project</DialogTrigger>
      <DialogPortal>
        <DialogOverlay class="dialog-overlay" />
        <DialogContent class="dialog-content">
          <DialogTitle>Delete project?</DialogTitle>
          <DialogDescription>This action cannot be undone.</DialogDescription>
          <DialogClose>Delete</DialogClose>
        </DialogContent>
      </DialogPortal>
    </DialogRoot>
  )
}
```

已实现：

- `DialogRoot`：`open` / `defaultOpen` / `modal` / `unmountOnHide` / `onOpenChange`。
- `DialogTrigger`、`DialogClose`、`DialogTitle`、`DialogDescription`、`DialogOverlay`、`DialogPortal`、`DialogContent`。
- 模态焦点陷阱、Tab 循环、Escape 与外部指针关闭、嵌套对话框只关闭最上层、关闭后焦点恢复。
- 模态期间的滚动锁、页面 pointer-events 锁、其他页面的 `aria-hidden`，以及离开动画结束后的统一释放。
- CSS transition / animation 退出检测；`data-state="closed"` 时开始离开动画，动画结束后再卸载。没有 Web Animations API 时立即卸载。
- `unmountOnHide={false}` 保留节点并隐藏；`forceMount` 保留节点且由消费方控制可见性。
- `onOpenAutoFocus`、`onCloseAutoFocus`、`onEscapeKeyDown`、`onPointerDownOutside`、`onInteractOutside`，均接收可取消的事件对象；Escape 与指针回调收到原生事件。

`DialogRoot` 的 children 可以是函数，获得 `{ open, close }` 作用域：

```tsx
<DialogRoot>
  {({ open, close }) => (
    <>
      <DialogTrigger>Open</DialogTrigger>
      {/* Portal / Content ... */}
    </>
  )}
</DialogRoot>
```

非模态 Dialog 仍支持 Escape、外部 pointerdown 和受控关闭，但本版本不提供 focusOutside 自动关闭。

## Tabs

```tsx
import {
  TabsContent,
  TabsList,
  TabsRoot,
  TabsTrigger,
} from '@actview/reka-ui/tabs'

export function SettingsTabs() {
  return (
    <TabsRoot defaultValue="profile">
      <TabsList aria-label="Settings">
        <TabsTrigger value="profile">Profile</TabsTrigger>
        <TabsTrigger value="security">Security</TabsTrigger>
      </TabsList>
      <TabsContent value="profile">Profile settings</TabsContent>
      <TabsContent value="security">Security settings</TabsContent>
    </TabsRoot>
  )
}
```

已实现 `TabsRoot`、`TabsList`、`TabsTrigger`、`TabsContent`：

- `modelValue` / `defaultValue` / `onUpdateModelValue`，以及 `orientation`、`activationMode`、`dir`、`unmountOnHide`。
- 水平/垂直方向键、Home/End、默认循环、跳过禁用项、RTL 方向切换。
- automatic 模式下方向键聚焦即激活；manual 模式下 Enter/Space 或点击激活。
- 触发器与面板的 ARIA 关联、自定义 `id` 同步、`asChild` 原生元素。
- 隐藏面板默认只卸载其 children，面板元素本身保留；`unmountOnHide={false}` 时保留 children 但隐藏。

`TabsIndicator` 不在 P1 范围内。

## Checkbox

```tsx
import { CheckboxIndicator, CheckboxRoot } from '@actview/reka-ui/checkbox'

export function AcceptTerms() {
  return (
    <CheckboxRoot name="accept" value="yes">
      <CheckboxIndicator>✓</CheckboxIndicator>
    </CheckboxRoot>
  )
}
```

已实现 `CheckboxRoot`、`CheckboxIndicator`：

- `modelValue` / `defaultValue` / `trueValue` / `falseValue`，`indeterminate` 状态。
- `onUpdateModelValue` 只在请求变化时触发；受控父组件拒绝更新时，本地不会偷偷改变状态。
- Space 切换；Enter 不会误触发。原生按钮由浏览器生成 Space 点击，`asChild` 的非按钮元素由组件补键盘处理。
- `disabled`、`required`、`aria-checked="mixed"`、`data-state`、`asChild` 原生元素；非表单目标的 disabled 会转换为 `aria-disabled`。
- `name` / `value` 生成视觉隐藏的原生 checkbox 输入，参与表单提交。
- 结构比较自定义 true/false 值；checkbox group 不在 P1 范围内。

## 与 Reka UI 的 API 差异

ActView 没有 Vue 的具名插槽、emit、attrs fallthrough 和组件 expose，因此：

- 默认插槽使用 `children`；Reka 的 scoped slot 使用函数 children。
- 具名插槽使用显式 render props（后续组件族按需提供）；事件使用回调 props。
- `asChild` 只支持**单个原生元素**。自定义组件请使用函数 children 显式接收属性，不要依赖 attrs 自动透传。
- `DialogRoot` 的函数 children 接收 `{ open, close }`，`TabsRoot` 接收 `{ modelValue }`，`CheckboxRoot` 接收 `{ modelValue, state }`。叶子部件（如 `DialogTrigger`）的函数 children 接收应绑定到目标元素的属性对象，包含内部提供的 `ref`。
- 不承诺 Reka 的组件 ref 形状。需要 DOM 时由函数 children 返回；内部焦点、定位与登记通过 Context 与显式 ref 完成。
- `onPointerDownOutside` / `onInteractOutside` 接收原生 `PointerEvent`，不是 Vue 的事件包装对象。

## 构建与验证

```bash
pnpm --filter @actview/reka-ui build
pnpm --filter @actview/reka-ui check
pnpm exec vitest run ecosystem/reka-ui/test
pnpm test:reka:browser
pnpm --filter @actview/reka-ui docs:dev
pnpm --filter @actview/reka-ui docs:build
```

`check` 会验证依赖禁用项、发布文件白名单、依赖/源码/产物 import、每个组件族的 gzip 预算，以及根入口树摇后不能带入其他组件族。发布包只包含 `dist`、`README.md`、`LICENSE` 和包元数据。

## Scoped CSS 集成

在 ActView VitePress 中使用 `@10coding/jsx-scoped` 时，demo 或页面组件可以通过同目录 `*.scoped.css` 声明文件级样式。库会把 VitePress 注入的 `scopedId="data-v-xxx"` 经内部 `Primitive` 展开为根 DOM 上的 `data-v-xxx` 属性，因此可以直接对 `DialogContent`、`TabsTrigger`、`CheckboxRoot` 等组件根节点写 scoped 选择器。`scopedId` 是样式集成约定，不需要作为业务 props 使用。

浏览器测试默认使用本机 Chrome；没有 Chrome 时可通过 `PW_CHANNEL=chromium` 指定 Playwright 渠道。

## 限制

- 仅支持 ActView JSX，不提供 Vue 兼容层。
- P1 只覆盖上述组件族中列出的部件和回调，不是 Reka UI 全部 API 的完整实现。
- 无样式、无图标、无文档站和演示运行时；消费方负责视觉样式。
- 初始 SSR 标记与 ARIA 关联已覆盖；带自定义部件 `id` 的首次服务端输出可能与客户端校准值不同，涉及自定义 ID 的场景应在水合后确认关联属性。

## License

MIT。部分组件与行为移植自 Reka UI（Copyright © 2023 UnoVue），完整版权与许可文本见 `LICENSE`。
