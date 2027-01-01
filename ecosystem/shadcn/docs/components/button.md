---
description: ActView shadcn 最小验证包中的 Button 组件，使用 scoped CSS 和语义变体。
---

# Button 按钮

Button 是原生 `<button>` 的语义封装，通过 `data-variant` 和 `data-size` 切换 scoped CSS。

:::demo 变体、尺寸、图标与禁用态
demo/button/basic
:::

## 用法

```tsx
import { Button } from '@actview/shadcn/button'

export function SaveButton() {
  return <Button variant="outline">保存</Button>
}
```

## Props

| 属性 | 类型 | 默认值 |
|---|---|---|
| `variant` | `default \| destructive \| outline \| secondary \| ghost \| link` | `default` |
| `size` | `default \| sm \| lg \| icon` | `default` |
| 其他 | 原生按钮属性 | 透传 |

`type` 不设默认值，保持浏览器原生行为。组件不提供 `asChild`；需要链接时可以直接在 `<a>` 上复用自己的样式，或等待后续多态适配层。
