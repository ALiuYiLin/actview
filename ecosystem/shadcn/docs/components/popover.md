---
description: 点击触发器打开的浮层面板。
---

# Popover 浮层

点击触发器打开的浮层面板。

:::demo 分享链接面板。
demo/popover/basic
:::

## 用法

```tsx
import { Popover, PopoverPortal, PopoverAnchor, PopoverTrigger } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add popover
```

## 导出

`Popover`、`PopoverPortal`、`PopoverAnchor`、`PopoverTrigger`、`PopoverContent`、`PopoverArrow`、`PopoverClose`、`PopoverHeader`、`PopoverTitle`、`PopoverDescription`

## 说明

支持 `side`、`align`、`sideOffset` 等 Reka 定位属性；触发器默认是按钮。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
