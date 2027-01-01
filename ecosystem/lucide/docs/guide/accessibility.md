---
description: Lucide 图标的默认 aria-hidden、无障碍标签、children 与 SVG title 限制。
---

# 可访问性 {#accessibility}

Lucide 图标默认被视为装饰性图形：没有明确的无障碍属性或子节点时，会输出 `aria-hidden="true"`。如果图标承载语义，请提供名称或说明。

## 默认行为

```tsx
import { Camera } from '@actview/lucide'

// 装饰图标：aria-hidden="true"
function Decorative() {
  return <Camera />
}

// 语义图标：不设置 aria-hidden
function Semantic() {
  return <Camera aria-label="拍照" />
}
```

以下情况不会自动添加 `aria-hidden`：

- 存在 `aria-*` 属性；
- 存在 `role` 属性；
- 存在 `title` 属性；
- 传入了 children。

`aria-hidden` 也可以由调用方显式控制。当前 ActView 对 `aria-*` 属性遵循以下规则：

- `aria-hidden={true}` 输出 `aria-hidden="true"`；
- `aria-hidden={false}` 输出 `aria-hidden="false"`；
- 传入 `null` / `undefined` 时移除该属性。

## 推荐写法

### 单独图标按钮

```tsx
import { Search } from '@actview/lucide'

function SearchButton() {
  return (
    <button type="button" aria-label="搜索">
      <Search aria-hidden="true" />
    </button>
  )
}
```

按钮已有文本名称时，图标可以继续使用默认的 `aria-hidden="true"`。

### 配合可见文字

```tsx
function SettingsLink() {
  return (
    <a href="/settings">
      <Settings aria-hidden="true" />
      设置
    </a>
  )
}
```

### 使用 desc 说明

图标支持向 SVG 添加 children。当前 ActView 会把 `desc` 以 SVG 命名空间创建，因此可以作为图标说明：

```tsx
import { Camera } from '@actview/lucide'

function CameraIcon() {
  return (
    <Camera>
      <desc>相机</desc>
    </Camera>
  )
}
```

传入 children 后图标不会自动设置 `aria-hidden`。

## SVG title 的当前限制

当前 ActView 的 SVG 标签白名单**不包含 `title`**，因此：

```tsx
<Camera>
  <title>Camera</title>
</Camera>
```

中的 `title` 不会按 SVG 命名空间创建，不推荐依赖它提供可访问名称。请优先使用：

- 图标上的 `aria-label`；
- 关联其他元素的 `aria-labelledby`；
- `<desc>` children；
- 外层交互元素（按钮、链接）自身的文字或 `aria-label`。

## 与 Provider 一起使用

Provider 的 `class`、`size`、`color` 等配置不会影响图标已有的 aria 属性。无障碍属性始终通过图标或宿主元素传递：

```tsx
<LucideProvider size={20}>
  <button type="button" aria-label="搜索">
    <Search />
  </button>
</LucideProvider>
```

## 下一步

- [Provider 与上下文](/guide/provider)：默认配置与响应式更新
- [服务端渲染](/guide/ssr)：SSR 中的 Provider
- [API：LucideProps](/api/#lucideprops)：全部图标 props
