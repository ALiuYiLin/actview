---
description: 用户头像，加载失败时显示备用内容。
---

# Avatar 头像

用户头像，加载失败时显示备用内容。

:::demo 图片与文字备用内容。
demo/avatar/basic
:::

## 用法

```tsx
import { Avatar, AvatarImage, AvatarFallback } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add avatar
```

## 导出

`Avatar`、`AvatarImage`、`AvatarFallback`

## 说明

`AvatarImage` 加载失败时由 Reka UI 切换到 `AvatarFallback`。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
