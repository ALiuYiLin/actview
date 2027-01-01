---
description: 安装 @actview/lucide，在 ActView 应用中使用图标、图标搜索与分类、根入口命名导入、图标 props 与自定义图标。
---

# 安装与使用 {#installation}

`@actview/lucide` 是 Lucide 的 ActView 适配包。每个图标都是已经通过 `defineComponent` 创建的 ActView 组件；消费方不需要额外配置图标专用插件。

想按名称或分类找图标？打开[图标浏览器](/icons/)即可搜索全部图标并复制导入语句。

## 安装

```bash
pnpm add @actview/lucide actview @actview/jsx
```

如果项目还没有 ActView 的 JSX 编译器，可按 ActView 应用本身的方式配置 `@actview/compiler/vite`：

```ts
// vite.config.ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
})
```

图标组件本身已经预编译，因此引入 `@actview/lucide` 不要求为图标增加额外插件；上面的编译器配置用于你自己的 `.tsx` 页面组件。

## 基本用法

```tsx
import { createApp } from 'actview'
import { Camera, LucideProvider, Search } from '@actview/lucide'

function App() {
  return (
    <LucideProvider size={32} color="#2563eb" strokeWidth={2}>
      <Camera />
      <Search />
    </LucideProvider>
  )
}

createApp(App).mount('#app')
```

每个图标默认渲染为 `24 × 24` 的 SVG，`stroke="currentColor"`、`stroke-width="2"`，并带有 `lucide` / `lucide-icon` 类名。

## 导入方式

推荐像 `lucide-react` 一样从包根入口命名导入。图标模块是 ESM，构建工具可以对未使用的命名导出做 tree-shaking：

```tsx
import { Camera, House, Search, SquareSquare } from '@actview/lucide'
```

根入口同时导出全部图标、常用别名和 `LucideProvider` 等运行时 API。此外还支持：

```tsx
// icons 命名空间：适合按名称动态查找
import * as icons from '@actview/lucide/icons'

// 深导入：显式加载单个图标模块
import Camera from '@actview/lucide/icons/camera'
```

- **命名空间**适合需要按名称访问图标的场景，例如 `icons.Camera`。
- **深导入**只引入单个图标模块，适合希望显式控制模块加载粒度的场景。

无论使用哪种方式，每个图标模块的默认导出都是同一个 `defineComponent` 组件。

## 图标 props

| Prop | 类型 | 说明 |
| --- | --- | --- |
| `size` | `string \| number` | 宽度与高度，默认 `24` |
| `color` | `string` | SVG `stroke` 颜色，默认 `currentColor` |
| `strokeWidth` | `string \| number` | SVG 描边宽度，默认 `2` |
| `absoluteStrokeWidth` | `boolean` | 按 `strokeWidth * 24 / size` 计算绝对描边 |
| `class` | `string` | 合并到 SVG 的 class |
| `className` | `string` | React 风格别名，会归并到 `class` |
| `children` | `VNodeChildren` | 追加到 SVG 内的节点，例如 `<desc>` |

剩余的 SVG props 会传给根 `<svg>`。ActView 按原样属性名写入 SVG，因此包内会把常见的 camelCase SVG 属性（如 `strokeLinecap`、`strokeLinejoin`、`fillOpacity`、`clipPath`）转换为合法的 kebab-case 属性。

```tsx
import { Bell } from '@actview/lucide'

function AlertIcon() {
  return (
    <Bell
      size={40}
      color="var(--color-warning)"
      strokeWidth={2.5}
      strokeLinecap="round"
      class="alert-icon"
    />
  )
}
```

## LucideProvider

`LucideProvider` 通过 ActView Context 为后代图标提供默认配置：

```tsx
import { Camera, House, LucideProvider } from '@actview/lucide'

function Toolbar() {
  return (
    <LucideProvider
      size={20}
      color="currentColor"
      strokeWidth={1.75}
      class="toolbar-icon"
    >
      <Camera />
      <House />
    </LucideProvider>
  )
}
```

- Provider 只影响后代图标，不会修改外部图标。
- 图标的显式 props 会覆盖 Provider 的默认值。
- 支持嵌套 Provider，内层配置优先。
- Provider 的 props 是响应式的，尺寸 / 颜色 / 描边变化时图标会同步更新。
- 详见 [Provider 与上下文](/guide/provider)。

## 自定义图标

可以复用核心 `Icon` 渲染器或 `createLucideIcon` 创建自定义图标：

```tsx
import {
  Icon,
  createLucideIcon,
  type IconNode,
} from '@actview/lucide'

const badgeNode: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '9' }],
  ['path', { d: 'm9 12 2 2 4-4' }],
]

const Badge = createLucideIcon('badge-check-custom', badgeNode)

function CustomIcons() {
  return (
    <div>
      <Badge size={28} color="green" />
      <Icon iconNode={badgeNode} size={28} />
    </div>
  )
}
```

`createLucideIcon(name, iconNode)` 返回一个带显示名称的 `Component<LucideProps>`；`name` 用于生成 `lucide-*` 类名与组件显示名称。`Icon` 是底层 SVG 渲染器，适合直接复用图标节点。

## 类型

```ts
import type {
  IconNode,
  LucideConfig,
  LucideIcon,
  LucideProps,
  LucideProviderProps,
  LucideContextValue,
} from '@actview/lucide'
```

图标组件类型为 `Component<LucideProps>`。自定义 `iconNode` 使用 `IconNode` 元组数组：

```ts
type IconNode = [
  elementName: 'circle' | 'ellipse' | 'g' | 'line' | 'path' | 'polygon' | 'polyline' | 'rect',
  attrs: Record<string, string>,
][]
```

## 无障碍与 SSR

- 默认设置 `aria-hidden="true"`；传入无障碍 props、`aria-*` 或 children 时不再自动设置。详见[可访问性](/guide/accessibility)。
- `LucideProvider` 基于 ActView Context，可在 `renderToString` / `renderToStringAsync` 中使用。详见[服务端渲染](/guide/ssr)。

## 生成图标快照

`src/icons` 与 `src/aliases` 中的图标模块是 Lucide 生成结果的快照，并作为源码提交到本仓库；日常构建只编译这些文件，不重新生成图标。

- 图标快照约 2,030 个模块，包含 Lucide 图标定义与别名表。
- 不要手工编辑 `src/icons/*`、`src/aliases/aliases.ts`、`prefixed.ts`、`suffixed.ts`。
- 更新图标集时，应从 Lucide 上游重新生成并整体替换快照；相关基线记录在该包的 README 中。
- 文档站的图标名称、标签与分类数据由 `scripts/generate-docs-metadata.mjs` 从同一 Lucide 基线生成。

## 下一步

- [图标浏览器](/icons/)：按名称或标签搜索图标，按分类筛选并复制导入语句
- [Provider 与上下文](/guide/provider)：默认配置、`useLucideContext()` 与响应式更新
- [API 参考](/api/)：全部导出、props 与类型
- [图标实验室](/examples/)：实时调整尺寸、描边与颜色
- [可访问性](/guide/accessibility)：`aria-hidden`、标签与 SVG children
- [服务端渲染](/guide/ssr)：在 SSR 中渲染带 Provider 的图标
