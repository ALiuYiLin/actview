---
description: 可按压切换的按钮。
---

# Toggle 切换按钮

可按压切换的按钮。

:::demo 默认与描边两种变体。
demo/toggle/basic
:::

## 用法

```tsx
import { Toggle } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add toggle
```

## 导出

`Toggle`

## 说明

支持 `variant="default" | "outline"` 与 `size="default" | "sm" | "lg"`，状态来自 Reka UI 的 `aria-pressed`。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
