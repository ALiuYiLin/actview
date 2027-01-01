---
description: 一组可按压按钮。
---

# ToggleGroup 按钮组

一组可按压按钮。

:::demo 文本格式按钮组。
demo/toggle-group/basic
:::

## 用法

```tsx
import { ToggleGroup, ToggleGroupItem } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add toggle-group
```

## 导出

`ToggleGroup`、`ToggleGroupItem`

## 说明

组上设置 `variant` 与 `size`，通过 `data-variant` / `data-size` 传递给组内按钮。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
