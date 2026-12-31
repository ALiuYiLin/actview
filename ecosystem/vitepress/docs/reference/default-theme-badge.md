---
description: 使用 VPBadge 组件为 ActView VitePress 文档的标题添加状态标签。
---

<script setup>
import { VPBadge } from '@actview/vitepress/theme'
</script>

# 徽标 {#badge}

徽标可以为标题添加状态，例如指定部分的类型或支持的版本。

## 用法 {#usage}

ActView VitePress 没有全局组件自动注册，需要从主题显式导入 `VPBadge`：

```md
<script setup>
import { VPBadge } from '@actview/vitepress/theme'
</script>

### Title <VPBadge type="info" text="default" />
### Title <VPBadge type="tip" text="^1.9.0" />
### Title <VPBadge type="warning" text="beta" />
### Title <VPBadge type="danger" text="caution" />
```

上面的代码渲染如下：

### Title <VPBadge type="info" text="default" />
### Title <VPBadge type="tip" text="^1.9.0" />
### Title <VPBadge type="warning" text="beta" />
### Title <VPBadge type="danger" text="caution" />

## 自定义子节点 {#custom-children}

`<VPBadge>` 接受 `children`，它将显示在徽标中：

```md
### Title <VPBadge type="info">custom element</VPBadge>
```

### Title <VPBadge type="info">custom element</VPBadge>

## 自定义不同类型徽标的背景色 {#customize-type-color}

可以通过覆盖 CSS 变量自定义不同类型 `<VPBadge />` 的样式。默认值如下：

```css
:root {
  --vp-badge-info-border: transparent;
  --vp-badge-info-text: var(--vp-c-text-2);
  --vp-badge-info-bg: var(--vp-c-default-soft);

  --vp-badge-tip-border: transparent;
  --vp-badge-tip-text: var(--vp-c-brand-1);
  --vp-badge-tip-bg: var(--vp-c-brand-soft);

  --vp-badge-warning-border: transparent;
  --vp-badge-warning-text: var(--vp-c-warning-1);
  --vp-badge-warning-bg: var(--vp-c-warning-soft);

  --vp-badge-danger-border: transparent;
  --vp-badge-danger-text: var(--vp-c-danger-1);
  --vp-badge-danger-bg: var(--vp-c-danger-soft);
}
```

## `<VPBadge>` {#vpbadge}

`<VPBadge>` 组件接受以下属性：

```ts
interface VPBadgeProps {
  text?: string
  type?: 'info' | 'tip' | 'warning' | 'danger'
  children?: any
}
```

`children` 优先于 `text`。`type` 默认为 `tip`。
