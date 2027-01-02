---
description: 按固定宽高比约束内容区域。
---

# AspectRatio 宽高比

按固定宽高比约束内容区域。

:::demo 16:9 的媒体容器。
demo/aspect-ratio/basic
:::

## 用法

```tsx
import { AspectRatio } from '@actview/shadcn'
import '@actview/shadcn-theme/themes/luma.css'
```

通过 CLI 复制到项目（首次使用先执行一次 `npx @actview/shadcn-cli init`）：

```bash
npx @actview/shadcn-cli add aspect-ratio
```

## 导出

`AspectRatio`

## 说明

通过 `ratio` 传入宽高比数值；外层比例容器固定为 `<div>`，内部内容绝对定位填充。

内部内容节点支持 `as` 与 `asChild`，与 Reka 的 AspectRatio 约定一致；外层比例容器仍负责 `padding-bottom` 比例和 `sd-aspect-ratio` 样式。`asChild` 时目标元素成为内容节点，需要自行铺满宽高。`children` 也支持函数形式：

```tsx
<AspectRatio ratio={16 / 9}>
  {({ aspect }) => <div>宽高比：{aspect}</div>}
</AspectRatio>
```

| 属性 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `ratio` | `number` | `1` | 期望宽高比，例如 `16 / 9` |
| `as` | `string` | `div` | 内部内容节点的标签 |
| `asChild` | `boolean` | `false` | 将内容属性合并到单个原生元素或自定义组件子节点 |
| `children` | 内容或函数 | - | 函数形式接收 `{ aspect }` |

组件不提供 Tailwind 类名，也不需要 Vue；外观全部来自主题包的 `sd-*` 样式。其他能力说明见[限制说明](/guide/limitations)。
