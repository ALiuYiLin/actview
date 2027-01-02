---
description: 用于展示重要的状态或说明信息。
---

# Alert 提示

用于展示重要的状态或说明信息。

:::demo 默认与破坏性两种提示。
demo/alert/basic
:::

## 用法

```tsx
import { Alert, AlertTitle, AlertDescription } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add alert
```

## 导出

`Alert`、`AlertTitle`、`AlertDescription`

## 说明

通过 `variant` 切换 `default` 与 `destructive`。

`Alert`、`AlertTitle`、`AlertDescription` 都支持 `asChild` 和 `as` 多态；默认分别渲染 `<div>`，自定义组件需要透传收到的 props。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。其他能力说明见[限制说明](/guide/limitations)。
