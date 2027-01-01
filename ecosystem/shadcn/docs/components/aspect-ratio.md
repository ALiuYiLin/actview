---
description: 按固定宽高比约束内容区域。
---

# AspectRatio 宽高比

按固定宽高比约束内容区域。

:::demo 16:9 的媒体容器。
demo/aspect-ratio/basic
:::

## 用法

```tsx
import { AspectRatio } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add aspect-ratio
```

## 导出

`AspectRatio`

## 说明

通过 `ratio` 传入宽高比数值；内容是绝对定位填充的。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
