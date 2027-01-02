---
description: ActView 原生 AspectRatio 宽高比容器：padding-bottom 比例盒子与绝对定位内容。
---

# AspectRatio 宽高比 {#aspect-ratio}

AspectRatio 用外层容器的 `padding-bottom` 百分比保持指定比例，内部内容绝对定位铺满。它不加载图片，只负责布局约束；常与 Avatar、视频封面或媒体卡片组合。

:::demo 基础宽高比容器：16 : 9
demo/aspect-ratio/basic
:::

## 用法

```tsx
import { AspectRatio } from '@actview/reka-ui/aspect-ratio'

<div style="width: 320px">
  <AspectRatio ratio={16 / 9}>
    <img
      src="/cover.png"
      alt="封面"
      style="width: 100%; height: 100%; object-fit: cover"
    />
  </AspectRatio>
</div>
```

## API

### AspectRatio

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `ratio` | `number` | `1` | 期望宽高比，例如 `16 / 9`、`4 / 3`、`2`；应大于 0 |
| `as` | `string` | `'div'` | 内部内容的原生标签名 |
| `asChild` | `boolean` | `false` | 将内部内容合并到单个子元素或自定义组件 |
| `children` | `VNodeChildren \| (scope) => any` | - | 内容或 `{ aspect }` 函数 children |

`aspect` 是 `(1 / ratio) * 100`，即外层 `padding-bottom` 的百分比。例如 `ratio={2}` 时 `aspect` 为 `50`。

## 结构与样式

```tsx
<div
  data-reka-aspect-ratio-wrapper=""
  style="position:relative;width:100%;padding-bottom:56.25%"
>
  <div style="position:absolute;inset:0px">
    {/* children */}
  </div>
</div>
```

- 外层 wrapper 固定为相对定位并铺满父容器宽度；它不接受业务 `class`。
- `as` / `asChild` 和传入的 DOM 属性作用于内部的 Primitive，内联样式固定叠加 `position: absolute; inset: 0px`。
- 内容需要设置 `width: 100%`、`height: 100%`（或其它铺满方式）才能填满比例盒子。
- 可用 `data-reka-aspect-ratio-wrapper` 选择器定位外层容器。

## 函数 children

```tsx
<AspectRatio ratio={16 / 9}>
  {({ aspect }) => <div>padding-bottom: {aspect}%</div>}
</AspectRatio>
```

`aspect` 为数字百分比。`asChild` 与函数 children 可以组合使用，函数应返回单个元素或自定义组件 VNode。
