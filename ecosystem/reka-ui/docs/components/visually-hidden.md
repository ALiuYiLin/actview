---
description: ActView 原生 VisuallyHidden 与 VisuallyHiddenInput：视觉隐藏、辅助技术可读与表单隐藏输入。
---

# VisuallyHidden 视觉隐藏 {#visually-hidden}

VisuallyHidden 把内容从视觉上隐藏，但默认仍保留在无障碍树中，常用于图标按钮的可读文本、跳过链接或需要屏幕阅读器朗读的提示。它也提供表单用的隐藏原生输入组件。

:::demo 图标按钮与隐藏的可读文本
demo/visually-hidden/basic
:::

## VisuallyHidden

```tsx
import { VisuallyHidden } from '@actview/reka-ui/visually-hidden'

<button type="button">
  <span aria-hidden="true">🔍</span>
  <VisuallyHidden>搜索文档</VisuallyHidden>
</button>
```

### API

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `feature` | `'focusable' \| 'fully-hidden'` | `'focusable'` | 是否同时从无障碍树与 Tab 顺序中移除 |
| `as` | `string` | `'span'` | 原生标签名 |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | 节点 | - | 内容 |

行为：

- `focusable`（默认）：只应用视觉隐藏样式，仍然可以被辅助技术读取，并保留自身可聚焦性。
- `fully-hidden`：额外设置 `aria-hidden="true"`、`data-hidden=""`、`tabindex="-1"`。
- 视觉隐藏样式包含 `position: absolute`、1px 尺寸、裁剪、`clip-path`、不换行等，且通过 CSS 字符串输出以兼容 DOM 与 SSR。
- 当内容被从无障碍树移除、`name` 存在且未提供 `aria-label` 时，以 `name` 作为兜底标签。

## VisuallyHiddenInput

用于与可见控件并排渲染一个原生表单输入，常见于自定义复选框、Toggle 与 Switch。输入自身视觉隐藏，并从无障碍树和 Tab 顺序移除。

```tsx
<VisuallyHiddenInput
  type="checkbox"
  name="terms"
  value="accepted"
  checked={accepted}
/>
```

### API

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `name` | `string` | **必填** | 表单字段名 |
| `type` | `string` | - | 原生输入类型，使用方通常传 `checkbox` |
| `value` | `string \| number \| boolean \| null` | - | 标量提交值；`null`/`undefined` 不输出 value |
| `checked` | `boolean` | `false` | 原生 checked |
| `required` | `boolean` | `false` | 原生 required |
| `disabled` | `boolean` | `false` | 原生 disabled |
| `feature` | `'focusable' \| 'fully-hidden'` | `'fully-hidden'` | 隐藏级别 |

当前只支持标量 `value`；数组/对象分组序列化请直接使用自定义原生输入。

## 样式集成

`VisuallyHidden` 的视觉隐藏样式会与传入 `style` 合并；`fully-hidden` 时显式 `aria-hidden`、`data-hidden` 与 `tabindex` 优先。若只需要视觉隐藏但允许键盘聚焦，保持默认 `feature="focusable"`。
