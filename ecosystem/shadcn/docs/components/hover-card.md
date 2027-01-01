---
description: 悬停后展示补充信息的浮层。
---

# HoverCard 悬停卡片

悬停后展示补充信息的浮层。

:::demo 悬停用户名显示资料卡。
demo/hover-card/basic
:::

## 用法

```tsx
import { HoverCard, HoverCardPortal, HoverCardTrigger, HoverCardContent } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add hover-card
```

## 导出

`HoverCard`、`HoverCardPortal`、`HoverCardTrigger`、`HoverCardContent`、`HoverCardArrow`

## 说明

通过 `openDelay` 与 `closeDelay` 控制悬停延迟。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
