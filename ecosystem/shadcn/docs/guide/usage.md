# 使用组件

本指南介绍如何在 ActView 项目中使用、组合和定制 shadcn 组件。

## 选择引入方式

| 方式 | 适合场景 | 特点 |
|---|---|---|
| 直接导入 | 想快速使用组件并跟随主题包更新 | 从 `@actview/shadcn` 导入，组件代码由包维护 |
| CLI 复制 | 想修改组件源码和 CSS | 组件复制到项目，配置保存在 `components.json` |

### 直接导入

```bash
pnpm add @actview/shadcn @actview/shadcn-theme actview @actview/jsx
```

```tsx
import { Button } from '@actview/shadcn/button'
import '@actview/shadcn-theme/themes/luma.css'

export function SaveButton() {
  return <Button variant="outline">保存</Button>
}
```

### 复制到项目

先安装运行时依赖，再执行初始化：

```bash
pnpm add actview @actview/jsx @actview/reka-ui
npx @actview/shadcn-cli init --style luma
npx @actview/shadcn-cli add button
```

`init` 会把配置写入项目根目录的 `components.json`。之后的 `add` 会读取该配置，不需要每次都传 `--style`、`--theme` 等参数。

生成的文件默认位于：

```text
components/
  theme.css
  ui/
    button/
      Button.tsx
      button.css
      index.ts
```

在代码中按配置的路径别名引入生成的组件：

```tsx
import { Button } from '@/components/ui/button'
```

如果项目使用其他别名或没有配置路径别名，请按照实际输出位置调整导入路径。

## 组合组件

`Button`、`Badge`、`BreadcrumbLink` 等组件支持 `asChild`，可以把样式和属性合并到单个子元素：

```tsx
<Button asChild variant="outline">
  <a href="/docs">查看文档</a>
</Button>
```

触发器、菜单项等基于 Reka UI 的部件也支持 `asChild`。例如，用 `DialogTrigger` 组合一个 `Button`：

```tsx
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

export function PublishDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button>发布更新</Button>
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogContent>
          <DialogTitle>发布新版本</DialogTitle>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}
```

自定义组件作为 `asChild` 子节点时，需要把收到的 props 透传到自己的根元素。不要将 `Button` 作为触发器的普通 children 嵌套，否则会产生嵌套的 `<button>`。

## 主题切换

直接导入时，把主题文件换成另一个预设即可：

```tsx
import '@actview/shadcn-theme/themes/lyra.css'
```

使用 CLI 复制时，重新执行初始化并覆盖主题文件：

```bash
npx @actview/shadcn-cli init --style lyra --theme violet --overwrite-theme
```

`init` 会更新 `components.json` 并按新配置重建 `theme.css`。如果省略 `--overwrite-theme`，已存在的 `theme.css` 会保留；`--force` 只覆盖组件文件，不会覆盖主题文件。

## 样式定制

通过 CLI 复制后的文件完全归项目所有，可以直接修改：

- `components/theme.css`：颜色、字体、圆角等 tokens
- `components/ui/button/button.css`：Button 的结构样式
- `components/ui/button/Button.tsx`：组件行为与属性

需要重新生成已有组件时使用 `--force`：

```bash
npx @actview/shadcn-cli add button --force
```

完整主题和 token 选项见[主题与样式](./themes)。
