---
description: ActView 原生 Separator：水平/垂直、语义分隔线与 decorative 装饰模式。
---

# Separator 分隔线 {#separator}

Separator 用一条线分隔内容区域。默认具有 `separator` 语义；设置为 `decorative` 时只保留视觉分隔，不进入无障碍树。

:::demo 水平与垂直分隔线
demo/separator/basic
:::

## 用法

```tsx
import { Separator } from '@actview/reka-ui/separator'

<div>
  <span>ActView</span>
  <Separator orientation="vertical" />
  <span>无障碍组件</span>
</div>

<Separator />
```

## API

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `orientation` | `'horizontal' \| 'vertical'` | `'horizontal'` | 视觉方向；非 `vertical` 时回退为水平 |
| `decorative` | `boolean` | `false` | 装饰性分隔线：`role="none"`，不输出 `aria-orientation` |
| `as` | `string` | `'div'` | 原生标签名，例如 `hr` |
| `asChild` | `boolean` | `false` | 合并到单个子元素或自定义组件 |
| `children` | 节点 | - | 可选内容 |

### 语义与属性

- 非装饰模式：`role="separator"`；垂直时额外输出 `aria-orientation="vertical"`，水平方向使用 ARIA 默认值而不显式输出。
- 装饰模式：`role="none"`，不输出 `aria-orientation`。
- 所有模式都输出 `data-orientation="horizontal|vertical"`。

```tsx
<Separator />
<Separator orientation="vertical" />
<Separator decorative />
<Separator asChild>
  <hr class="my-separator" />
</Separator>
```

## 样式

组件不自带宽高、颜色或边框；请自行提供：

```css
.separator-horizontal {
  height: 1px;
  border: 0;
  background: var(--vp-c-divider);
}

.separator-vertical {
  width: 1px;
  height: 20px;
  background: var(--vp-c-divider);
}
```
