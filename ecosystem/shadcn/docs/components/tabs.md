---
description: 多标签内容切换。
---

# Tabs 标签页

多标签内容切换。

:::demo 三个标签页内容。
demo/tabs/basic
:::

## 用法

```tsx
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add tabs
```

## 导出

`Tabs`、`TabsList`、`TabsTrigger`、`TabsContent`

## 说明

使用 `defaultValue` 或 `modelValue` 控制当前标签；切换用 `value` 关联触发器与内容。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
