---
description: 层级导航路径。
---

# Breadcrumb 面包屑

层级导航路径。

:::demo 带分隔符与省略号的路径。
demo/breadcrumb/basic
:::

## 用法

```tsx
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add breadcrumb
```

## 导出

`Breadcrumb`、`BreadcrumbList`、`BreadcrumbItem`、`BreadcrumbLink`、`BreadcrumbPage`、`BreadcrumbSeparator`、`BreadcrumbEllipsis`

## 说明

当前页使用 `BreadcrumbPage`，它会输出 `aria-current="page"`。

`Breadcrumb`、`BreadcrumbList`、`BreadcrumbItem`、`BreadcrumbLink`、`BreadcrumbPage`、`BreadcrumbSeparator`、`BreadcrumbEllipsis` 都支持 `asChild` 和 `as` 多态，默认保留 `nav`、`ol`、`li`、`a`、`span` 等语义标签；自定义组件需要透传合并后的 props。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。其他能力说明见[限制说明](/guide/limitations)。
