---
description: 语义化数据表格。
---

# Table 表格

语义化数据表格。

:::demo 成员列表表格。
demo/table/basic
:::

## 用法

```tsx
import { Table, TableHeader, TableBody, TableFooter } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add table
```

## 导出

`Table`、`TableHeader`、`TableBody`、`TableFooter`、`TableRow`、`TableHead`、`TableCell`、`TableCaption`

## 说明

`Table` 外层带横向滚动容器；所有部件都输出原生表格语义。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
