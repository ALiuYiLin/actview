---
description: "@actview/lucide API：图标 props、LucideProvider、useLucideContext、createLucideIcon、Icon 与类型。"
---

# API 参考 {#api}

图标像 `lucide-react` 一样从根入口命名导入：

```tsx
import { SquareSquare } from '@actview/lucide'
```

运行时 API 同样从根入口导入：

```ts
import {
  Icon,
  LucideProvider,
  createLucideIcon,
  DEFAULT_CONFIG,
  useLucideContext,
} from '@actview/lucide'
```

按名称动态查找或显式加载单图标模块时，可以使用 `icons` 命名空间或深导入。

## 导出总览

| 导出 | 类型 | 说明 |
| --- | --- | --- |
| 全部图标组件 | `LucideIcon` | 根入口、`icons` 命名空间与 `icons/*` 深导入均可用 |
| `icons` | 命名空间 | 全部图标的字典，例如 `icons.Camera` |
| 图标别名 | `LucideIcon` | 从根入口导出，例如 `CameraIcon`、`LucideCamera` |
| `Icon` | 组件 | 底层 SVG 渲染器，接收 `iconNode` |
| `createLucideIcon(name, iconNode)` | 函数 | 创建自定义图标组件 |
| `LucideProvider` | 组件 | 通过 ActView Context 提供默认图标配置 |
| `useLucideContext()` | 函数 | 在 setup 中读取最近的 Lucide Context |
| `DEFAULT_CONFIG` | `LucideConfig` | 内置默认配置 |
| `IconNode`、`LucideProps`、`LucideIcon`、`LucideConfig`、`LucideContextValue`、`LucideProviderProps` | 类型 | 类型导出 |

图标模块的深导入形式：

```ts
import Camera, { __iconNode } from '@actview/lucide/icons/camera'
```

`__iconNode` 是生成时导出的原始图标节点数组；通常只使用默认导出的组件。

## LucideProps

```ts
interface LucideProps extends SVGAttributes {
  size?: string | number
  color?: string
  strokeWidth?: string | number
  absoluteStrokeWidth?: boolean
  class?: string
  className?: string
  title?: string
  children?: VNodeChildren
  scopedId?: string
}
```

`SVGAttributes` 来自 `@actview/jsx`，其余合法 SVG 属性会透传到根 `<svg>`。

| Prop | 说明 |
| --- | --- |
| `size` | 宽高，默认使用 Provider 的 `size` 或 `24` |
| `color` | stroke 颜色，默认使用 Provider 的 `color` 或 `currentColor` |
| `strokeWidth` | 描边宽度，默认使用 Provider 的 `strokeWidth` 或 `2` |
| `absoluteStrokeWidth` | 为 true 时按 `strokeWidth * 24 / size` 计算；继承 Provider 配置 |
| `class` | 合并到 `lucide lucide-icon lucide-{name}` 类名中 |
| `className` | React 风格别名，与 `class` 合并 |
| `title` | SVG 属性；同时作为无障碍属性，阻止默认 `aria-hidden` |
| `children` | 追加到 SVG 内部的节点，例如 `<desc>` |
| `scopedId` | 可选的 `@10coding/jsx-scoped` 作用域属性名，会绑定到根 `<svg>`，方便作用域样式选择图标 |

ActView SVG 属性不会自动把 camelCase 转成 kebab-case，因此包会把常见 SVG 属性名（`strokeWidth`、`strokeLinecap`、`strokeLinejoin`、`strokeDasharray`、`fillOpacity`、`fillRule`、`clipPath`、`clipRule` 等）规范化为真实 SVG 属性名。

## LucideProvider

```ts
interface LucideProviderProps {
  size?: number
  color?: string
  strokeWidth?: number
  absoluteStrokeWidth?: boolean
  class?: string
  children?: VNodeChildren
}
```

`LucideProvider` 渲染 ActView Context Provider，默认配置如下：

```ts
export const DEFAULT_CONFIG: LucideConfig = {
  size: 24,
  color: 'currentColor',
  strokeWidth: 2,
  absoluteStrokeWidth: false,
  class: '',
}
```

Provider 配置可被图标 props 覆盖；嵌套 Provider 的内层配置优先；props 变化时通过 `computed` 驱动图标重新渲染。

## useLucideContext()

```ts
type LucideContextValue = ComputedRef<LucideConfig>

function useLucideContext(): LucideContextValue | undefined
```

- 必须在组件 setup 或 render 上下文中调用。
- 没有 Provider 时返回 `undefined`。
- 返回的是 `ComputedRef`，在 render 中读取 `.value` 保持响应式。
- 适合自定义图标、配置读取组件或组合式函数。

```tsx
import { useLucideContext } from '@actview/lucide'

function CurrentSize() {
  const context = useLucideContext()
  return <span>{context?.value.size ?? 24}</span>
}
```

## createLucideIcon()

```ts
function createLucideIcon(
  iconName: string,
  iconNode: IconNode,
): LucideIcon
```

返回带 `name` 的 `Component<LucideProps>`。`iconName` 用于：

- 生成 `lucide-{kebabName}` 系列类名；
- 设置组件显示名称（例如 `createLucideIcon('coffee', ...)` 的显示名为 `Coffee`）。

```tsx
import { createLucideIcon, type IconNode } from '@actview/lucide'

const node: IconNode = [
  ['circle', { cx: '12', cy: '12', r: '9' }],
  ['path', { d: 'm9 12 2 2 4-4' }],
]

const Badge = createLucideIcon('badge-check-custom', node)
```

图标组件是预编译的 `defineComponent` 对象，消费方无需额外编译器插件即可使用。

## Icon

`Icon` 是底层渲染器：

```ts
interface IconProps extends LucideProps {
  iconNode: IconNode
  name?: string
}
```

```tsx
import { Icon, type IconNode } from '@actview/lucide'

const node: IconNode = [
  ['path', { d: 'M12 5l7 7-7 7' }],
]

function ArrowIcon() {
  return <Icon iconNode={node} name="arrow-custom" />
}
```

`Icon` 负责：

- 生成 SVG 根元素与默认 SVG 属性；
- 渲染 `iconNode` 中的 `path` / `circle` / `line` 等子元素；
- 合并 Provider、`class` / `className` 和名称类；
- 提供默认 `aria-hidden` 行为；
- 计算 `absoluteStrokeWidth`。

## IconNode

```ts
type IconNode = [
  elementName:
    | 'circle'
    | 'ellipse'
    | 'g'
    | 'line'
    | 'path'
    | 'polygon'
    | 'polyline'
    | 'rect',
  attrs: Record<string, string>,
][]
```

每个条目对应一个 SVG 子元素及属性。属性值使用字符串（与 Lucide 生成数据一致）。

## 类型

| 类型 | 说明 |
| --- | --- |
| `IconNode` | 图标节点的元组数组 |
| `LucideProps` | 图标组件 props，继承 ActView `SVGAttributes` |
| `LucideIcon` | `Component<LucideProps>` |
| `LucideConfig` | Provider 配置对象 |
| `LucideContextValue` | `ComputedRef<LucideConfig>` |
| `LucideProviderProps` | Provider 组件 props |

## 图标入口

推荐从根入口命名导入；以下入口也指向同一个图标组件：

```ts
import { Camera } from '@actview/lucide'
import * as icons from '@actview/lucide/icons'
import CameraDefault from '@actview/lucide/icons/camera'
```

- 根入口按名称静态导入，构建工具可以 tree-shake 未使用的图标。
- `@actview/lucide/icons` 是全部图标的索引。
- `@actview/lucide/icons/*` 是单图标模块；生成别名文件（例如 `activity-square`）会重导出目标图标。
- 深导入适合希望显式控制模块加载粒度的场景。
- 每个图标模块的默认导出都是同一个 `defineComponent` 组件。

## 当前范围

- 不包含 `DynamicIcon` 动态加载组件。
- 不包含图标生成脚本；`src/icons` 与 `src/aliases` 是已提交的 Lucide 快照。
- Context 基于 ActView 的 `createContext` / `useContext`，支持嵌套与 SSR。
- `title` 子节点的 SVG 命名空间限制仍然存在，可访问性请优先使用 `aria-label` / `<desc>`。
- `aria-hidden` 按当前 ActView 的 ARIA 语义输出；`aria-hidden={false}` 会得到 `aria-hidden="false"`。

## 下一步

- [图标浏览器](/icons/)：搜索、分类与复制导入语句
- [安装与使用](/guide/)：完整用法与 props
- [Provider 与上下文](/guide/provider)：配置、嵌套与 `useLucideContext`
- [可访问性](/guide/accessibility)：ARIA 与 SVG children
- [服务端渲染](/guide/ssr)：`renderToString` 与 `renderToStringAsync`
