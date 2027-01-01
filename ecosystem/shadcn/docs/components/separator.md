---
description: 分隔内容的横线或竖线。
---

# Separator 分隔线

分隔内容的横线或竖线。

:::demo 水平与垂直分隔线。
demo/separator/basic
:::

## 用法

```tsx
import { Separator } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add separator
```

## 导出

`Separator`

## 说明

通过 `orientation="horizontal" | "vertical"` 切换方向。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
