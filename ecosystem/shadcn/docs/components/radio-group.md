---
description: 单选选项组。
---

# RadioGroup 单选组

单选选项组。

:::demo 三个选项，默认选中第二个。
demo/radio-group/basic
:::

## 用法

```tsx
import { RadioGroup, RadioGroupItem, RadioGroupIndicator } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add radio-group
```

## 导出

`RadioGroup`、`RadioGroupItem`、`RadioGroupIndicator`

## 说明

使用 `defaultValue` 或 `modelValue` 控制选中项。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
