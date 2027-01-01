---
description: 表单控件标签。
---

# Label 标签

表单控件标签。

:::demo 与输入框、复选框关联。
demo/label/basic
:::

## 用法

```tsx
import { Label } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add label
```

## 导出

`Label`

## 说明

通过 `for` 关联表单控件；基于 Reka UI Label。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
