---
description: 多行文本输入框。
---

# Textarea 多行输入

多行文本输入框。

:::demo 普通与禁用状态。
demo/textarea/basic
:::

## 用法

```tsx
import { Textarea } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add textarea
```

## 导出

`Textarea`

## 说明

原生 `<textarea>` 封装，透传所有原生属性。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
