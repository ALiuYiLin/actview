---
description: 可折叠的内容分组，支持单项或多项展开。
---

# Accordion 手风琴

可折叠的内容分组，支持单项或多项展开。

:::demo 点击触发器展开或收起内容。
demo/accordion/basic
:::

## 用法

```tsx
import { Accordion, AccordionItem, AccordionHeader, AccordionTrigger } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（先执行 `init`，随后生成到 `components/ui/accordion/` 目录，每个组件独立成文件）：

```bash
npx @actview/shadcn-cli add accordion
```

## 导出

`Accordion`、`AccordionItem`、`AccordionHeader`、`AccordionTrigger`、`AccordionContent`

## 说明

使用 `type="single"` 或 `type="multiple"` 控制展开模式；`collapsible` 决定单项模式是否允许全部收起。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
