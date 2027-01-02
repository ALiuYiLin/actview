---
description: 状态或分类标签。
---

# Badge 徽章

状态或分类标签。

:::demo 六种内置视觉变体。
demo/badge/basic
:::

## 用法

```tsx
import { Badge } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add badge
```

## 导出

`Badge`

## 说明

通过 `variant` 切换样式：`default`、`secondary`、`outline`、`destructive`、`ghost`、`link`。

支持 `asChild`（合并到单个原生元素或自定义组件子节点）和 `as`（默认渲染 `<span>`）；自定义组件需要把收到的 props 透传到根元素。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。其他能力说明见[限制说明](/guide/limitations)。
