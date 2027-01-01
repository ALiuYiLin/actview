---
description: 开关切换。
---

# Switch 开关

开关切换。

:::demo 默认开启与未开启的开关。
demo/switch/basic
:::

## 用法

```tsx
import { Switch, SwitchThumb } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add switch
```

## 导出

`Switch`、`SwitchThumb`

## 说明

使用 `modelValue` / `defaultValue`，变化时触发 `onUpdateModelValue`。

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。`asChild`、自定义触发器组合等能力限制统一记录在[限制说明](/guide/limitations)。
