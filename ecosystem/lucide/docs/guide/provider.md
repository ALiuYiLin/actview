---
description: 使用 LucideProvider 与 useLucideContext 共享图标默认配置，并保持 ActView Context 的响应式行为。
---

# Provider 与上下文 {#provider}

Lucide 的默认尺寸、颜色、描边等配置可以通过 `LucideProvider` 传给整棵子树。它使用 ActView 的 `createContext` 实现，因此与原生的 Context Provider 具有相同的 SSR、嵌套和响应式语义。

## 默认配置

```ts
const DEFAULT_CONFIG: LucideConfig = {
  size: 24,
  color: 'currentColor',
  strokeWidth: 2,
  absoluteStrokeWidth: false,
  class: '',
}
```

图标会按以下优先级取值：

1. 图标自身的 props；
2. 最近一层 `LucideProvider` 的配置；
3. 内置的 `DEFAULT_CONFIG`。

## 基本用法

```tsx
import { LucideProvider } from '@actview/lucide'
import { Bell, Camera, House } from '@actview/lucide'

function App() {
  return (
    <LucideProvider
      size={28}
      color="currentColor"
      strokeWidth={1.75}
      class="app-icon"
    >
      <Camera />
      <Bell size={20} />
      <House />
    </LucideProvider>
  )
}
```

在这个例子中：

- `Camera` 和 `House` 使用 `28px` 尺寸与 `1.75` 描边；
- `Bell` 的显式 `size={20}` 覆盖 Provider 的 `size`；
- 所有图标都包含 `app-icon` 类名。

Provider 接受以下 props：

| Prop | 类型 | 默认值 |
| --- | --- | --- |
| `size` | `number` | `24` |
| `color` | `string` | `'currentColor'` |
| `strokeWidth` | `number` | `2` |
| `absoluteStrokeWidth` | `boolean` | `false` |
| `class` | `string` | `''` |
| `children` | `VNodeChildren` | — |

## 嵌套与覆盖

```tsx
<LucideProvider size={32} color="red">
  <Camera />
  <LucideProvider size={16} color="blue">
    <Camera />
  </LucideProvider>
</LucideProvider>
```

外层的 `Camera` 为 32px / 红色，内层的 `Camera` 为 16px / 蓝色。Provider 只影响后代，不会污染兄弟子树或外层图标。

## useLucideContext()

`useLucideContext()` 在组件 setup 中读取最近的 Provider 配置，返回 `LucideContextValue | undefined`。`LucideContextValue` 是 `ComputedRef<LucideConfig>` 的别名：

```tsx
import { useLucideContext } from '@actview/lucide'

function IconInfo() {
  const context = useLucideContext()

  return (
    <p>
      当前默认尺寸：{context?.value.size ?? '使用内置默认值'}
    </p>
  )
}
```

- 返回的是 ref，必须在 render 函数或计算属性中读取 `.value` 才能保持响应式；
- 没有 Provider 时返回 `undefined`，可以回退到 `DEFAULT_CONFIG`；
- 应在组件 setup 或 render 中调用；组件外无法读取当前组件树的 Context；
- 该 API 主要供自定义图标或配置面板使用，普通图标不需要手动调用。

## Provider 的响应式更新

Provider 的 props 是 ActView 的响应式 props。下面这段代码修改 `state.size` 后，图标会自动更新：

```tsx
import { reactive } from 'actview'
import { Camera, LucideProvider } from '@actview/lucide'

function App() {
  const state = reactive({ size: 48 })

  return (
    <div>
      <LucideProvider size={state.size}>
        <Camera />
      </LucideProvider>
      <button onClick={() => (state.size = 64)}>放大</button>
    </div>
  )
}
```

Icon 在渲染阶段读取上下文的 `.value`，因此对 Provider 配置的读取会被组件渲染 effect 追踪。

## Context 值与配置对象

当前上下文保存的是一个 `ComputedRef<LucideConfig>`，不是普通对象。这样做的原因是：

- Provider 的 props 在 setup 阶段读取一次，之后需要持续跟随 props 变化；
- 图标组件 setup 只执行一次，必须在 render 中读取 `.value`；
- ActView Context 采用 store-as-is 语义，原样保存这个 ref，正好保留其响应式能力。

因此如果你自己实现基于上下文的组件，应读取 `useLucideContext()?.value`，不要把它当作普通 `LucideConfig` 对象。

## 与 SSR 的关系

`LucideProvider` 通过 ActView Context Provider 传递配置。`renderToString` 会执行 Provider 组件并写入子树上下文，所以默认配置可以参与 SSR。详见[服务端渲染](/guide/ssr)。

## 下一步

- [可访问性](/guide/accessibility)：默认 `aria-hidden` 与标签写法
- [API：LucideProvider](/api/#lucideprovider)：完整 props 与类型
- [示例：图标实验室](/examples/)：调整尺寸、描边和颜色
