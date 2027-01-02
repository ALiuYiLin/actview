---
description: ActView shadcn 最小验证包中的 Button 组件，由主题包提供完整样式。
---

# Button 按钮

Button 是原生 `<button>` 的语义封装。组件本身不带样式，通过 `data-variant` 和 `data-size` 为具体主题提供选择器。

:::demo 变体、尺寸、图标与禁用态
demo/button/basic
:::

## 用法

```tsx
import { Button } from '@actview/shadcn/button'
import '@actview/shadcn-theme/themes/luma.css'

export function SaveButton() {
  return <Button variant="outline">保存</Button>
}
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `variant` | `default \| destructive \| outline \| secondary \| ghost \| link` | `default` | 样式变体 |
| `size` | `default \| sm \| lg \| icon` | `default` | 尺寸 |
| `as` | `string` | 未设置时渲染 `<button>` | 渲染标签；可用于自定义原生标签 |
| `asChild` | `boolean` | `false` | 将属性合并到单个原生元素或自定义组件子节点 |
| 其他 | 原生按钮属性 | - | 透传 |

`type` 不设默认值，保持浏览器原生行为。默认渲染 `<button>`；需要渲染为链接或组合其他组件时使用 `asChild`（自定义组件需要透传收到的 props）：

```tsx
<Button asChild variant="outline">
  <a href="/docs">文档</a>
</Button>
```

使用 CLI 复制组件时，先初始化项目配置，再执行 `add`：

```bash
npx @actview/shadcn-cli init --style luma
npx @actview/shadcn-cli add button
```

生成的 `components/ui/button/Button.tsx` 会从本地 `./button.css` 加载样式；`components.json` 保存主题和路径别名，输出目录可通过 `tsconfig.json` 的 `paths` 改变。
