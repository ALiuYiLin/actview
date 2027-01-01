---
description: 加载中的内容占位。
---

# Skeleton 骨架屏

加载中的内容占位。

:::demo 头像与文字行的占位。
demo/skeleton/basic
:::

## 用法

```tsx
import { Skeleton } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add skeleton
```

## 导出

`Skeleton`

## 说明

使用 `class` 设置宽高与圆角；主题提供 shimmer 动画。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
