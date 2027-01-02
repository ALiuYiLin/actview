---
description: 承载相关信息和操作的容器。
---

# Card 卡片

承载相关信息和操作的容器。

:::demo 带标题、描述、操作区与底部按钮的卡片。
demo/card/basic
:::

## 用法

```tsx
import { Card, CardHeader, CardTitle, CardDescription } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add card
```

## 导出

`Card`、`CardHeader`、`CardTitle`、`CardDescription`、`CardAction`、`CardContent`、`CardFooter`

## 说明

`Card`、`CardHeader`、`CardTitle`、`CardDescription`、`CardAction`、`CardContent`、`CardFooter` 都支持 `asChild` 和 `as` 多态；默认渲染 `<div>`，自定义组件需要透传收到的 props。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。其他能力说明见[限制说明](/guide/limitations)。
