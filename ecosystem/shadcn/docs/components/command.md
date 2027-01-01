---
description: 可搜索的命令列表。
---

# Command 命令面板

可搜索的命令列表。

:::demo 过滤命令并展示分组、分隔符与快捷键。
demo/command/basic
:::

## 用法

```tsx
import { Command, CommandInput, CommandList, CommandEmpty } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add command
```

## 导出

`Command`、`CommandInput`、`CommandList`、`CommandEmpty`、`CommandGroup`、`CommandGroupLabel`、`CommandItem`、`CommandSeparator`、`CommandShortcut`、`CommandDialog`

## 说明

过滤依据是 `value` 与 `keywords`，不是从 DOM 读取文本；空分组隐藏依赖 CSS `:has()`。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
