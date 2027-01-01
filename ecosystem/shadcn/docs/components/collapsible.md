---
description: 单个可展开或收起的区域。
---

# Collapsible 折叠区域

单个可展开或收起的区域。

:::demo 展开高级设置。
demo/collapsible/basic
:::

## 用法

```tsx
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add collapsible
```

## 导出

`Collapsible`、`CollapsibleTrigger`、`CollapsibleContent`

## 说明

关闭时默认卸载内容，可用 `unmountOnHide={false}` 保留并隐藏。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
