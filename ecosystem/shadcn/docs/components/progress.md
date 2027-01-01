---
description: 任务进度指示。
---

# Progress 进度条

任务进度指示。

:::demo 66% 的上传进度。
demo/progress/basic
:::

## 用法

```tsx
import { Progress, ProgressIndicator } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add progress
```

## 导出

`Progress`、`ProgressIndicator`

## 说明

使用 `modelValue` 表示进度；`null` 或 `undefined` 表示不确定态。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
