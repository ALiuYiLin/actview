---
description: 拖动选择数值。
---

# Slider 滑块

拖动选择数值。

:::demo 0 到 100 的单滑块。
demo/slider/basic
:::

## 用法

```tsx
import { Slider, SliderTrack, SliderRange, SliderThumb } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add slider
```

## 导出

`Slider`、`SliderTrack`、`SliderRange`、`SliderThumb`

## 说明

使用 `defaultValue` 或 `modelValue` 提供数值数组；支持键盘方向键。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
