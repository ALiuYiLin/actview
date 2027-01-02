---
env: dev
description: 编译器与构建：@actview/compiler 的组件自动包装、JSX 转换、Vite 插件与严格规则边界。
---

# 编译器与构建 {#compiler}

`@actview/compiler` 负责两件相互依赖的事情：

1. 把符合严格规则的函数组件改写为 `defineComponent(...)` 产物；
2. 使用 Babel 官方 JSX transform，把 JSX 降级为 `@actview/jsx` 的 automatic runtime 调用。

这两种转换有严格顺序：**组件转换必须在 JSX 转换之前**。如果在 JSX 已经变成 `_jsx()` / `jsx()` 调用之后再执行组件转换，原始 JSX 已经不存在，严格规则既无法识别也无法改写组件。`actviewPlugin` 已经按正确顺序组合了两者；手动配置 Babel 时也必须自行保证顺序。

## 知识地图

:::markmap
# ActView 编译器
## 组件转换
- 严格白名单
- 单末尾 return
- 直接 JSX 字面量
- 自动导入 defineComponent
## JSX 转换
- automatic runtime
- jsx 与 jsxs
- 开发态 jsxDEV
## Vite 插件
- enforce pre
- tsx、ts、js
- node_modules 硬排除
## 手动 defineComponent
- 任意 setup 逻辑
- 显式返回渲染函数
## 边界
- 无 scoped CSS
:::

## 两条转换管线

`createActviewJsxPlugin` 是对 Babel 官方 JSX transform 的薄封装：固定 `runtime: 'automatic'` 与 `importSource: '@actview/jsx'`，把 JSX 降级为 `@actview/jsx` 运行时调用；组件转换则由 `defineComponentPlugin` 完成。

```ts
import {
  createActviewJsxPlugin,
  createBabelTransform,
  defineComponentPlugin,
} from '@actview/compiler'

const transform = createBabelTransform([
  defineComponentPlugin, // 先处理仍是 JSX 的源码
  createActviewJsxPlugin(), // 再把 JSX 降级为运行时调用
])
```

`createActviewJsxPlugin()` 默认使用生产运行时 `@actview/jsx/jsx-runtime`（`jsx` / `jsxs`）；传入 `{ development: true }` 时使用开发运行时 `@actview/jsx/jsx-dev-runtime`（`jsxDEV`）。

## Vite 插件

通常只需要：

```ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
})
```

`actviewPlugin` 既是 `@actview/compiler/vite` 的命名导出，也是默认导出。它创建的插件名为 `actview-transform`，并设置 `enforce: 'pre'`，保证在 Vite 的 esbuild 处理前运行。

### 选项

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `babel` | `BabelTransformOptions` | 透传给 Babel 宿主壳，支持 `include` / `exclude`；`node_modules` 始终硬排除 |
| `development` | `boolean` | 是否使用 `jsxDEV`。未指定时，Vite `command === 'serve'` 或 `mode === 'development'` 时启用，否则关闭 |

### 处理范围

- 插件处理 `.tsx`、`.ts`、`.js` 文件，并会去掉模块 id 上的查询串（例如 HMR 的 `?t=`）后再判断扩展名。
- 不处理 `.jsx` 文件。
- `node_modules` 下的文件由 Babel 宿主壳硬排除，任何 `include` 规则都不能覆盖。需要现场编译依赖中的源码发行包时，可在 Vite / Rollup 配置里把该包 alias 到源码目录，并配合 `optimizeDeps.exclude`，使路径不再包含 `node_modules` 段。
- `.tsx` 和 `.js` 启用 JSX + TypeScript 解析。
- `.ts` 的常规解析只启用 TypeScript parser，**不启用 JSX parser**，以避免 `<T>(x: T) => x` 这类泛型箭头被误判为 JSX。需要 JSX 时请写在 `.tsx` 文件中。
- Babel 宿主壳固定 `babelrc: false`、`configFile: false`，不受项目级 Babel 配置干扰；转换结果保留行号并生成 source map。

开发模式下 JSX 使用 `jsxDEV`，生产模式下使用 `jsx` / `jsxs`；这一选择由 Vite 的 `command` / `mode` 或显式的 `development` 选项决定。

## 组件自动包装规则

只自动包装以下四种声明形态，且函数名必须以大写字母开头：

```tsx
// 1. function 声明
function App() {
  return <div>App</div>
}

// 2. export function 声明
export function Page() {
  return <div>Page</div>
}

// 3. const + 函数表达式
const Panel = function () {
  return <div>Panel</div>
}

// 4. export default + 具名函数声明
export default function Root() {
  return <div>Root</div>
}
```

候选函数还必须满足严格的函数体条件：

- 函数体必须是块体；
- 函数自身只有一个 `return`，且它是函数体的最后一条语句；嵌套函数中的 `return` 不计入；
- `return` 的参数必须直接是 JSX 元素（`<JSX />`）或 JSX Fragment（`<></>`），括号包裹仍可识别；
- 不满足上述条件时直接编译报错（带代码帧），而不是静默跳过。

例如，下面这些候选函数都会编译失败：

```tsx
// 非末尾 return / 多个 return
function Early(props: { ok: boolean }) {
  if (props.ok) return <A />
  return <B />
}

// return 参数不是直接 JSX
function Ternary(props: { ok: boolean }) {
  return props.ok ? <A /> : <B />
}

function Logical(props: { ok: boolean }) {
  return props.ok && <A />
}

function NullView() {
  return null
}

function ViaVariable() {
  const view = <div />
  return view
}

function ViaCall() {
  return jsx('div', null)
}

function ViaAssertion() {
  return <div /> as JSX.Element
}

function ReturnsRender() {
  return () => <div />
}
```

函数调用包括已经降级的 `jsx()` / `_jsx()` 调用；类型断言（`as`）同样不被接受。

条件渲染应写在 JSX 内部：

```tsx
function App(props: { ok: boolean }) {
  return <>{props.ok ? <A /> : <B />}</>
}
```

### 不会被自动包装的写法

以下形态不包装，也不会报错：

- 箭头函数（表达式体或块体）；
- 匿名默认导出函数，以及默认导出箭头函数；
- `async` 函数与 generator 函数；
- `let` / `var` 函数表达式；
- `export const App = function () { ... }` —— 当前 `export const` 不在白名单中；
- 对象方法，例如 `{ App() { return <div /> } }`；
- 作为高阶组件参数传入的函数；
- 小写名称的函数；
- 已经被 `defineComponent(...)` 包裹的函数（不会重复包装）。

箭头函数既不会获得自动的 setup / render 拆分，也不会被改写为 `defineComponent` 产物。需要箭头形组件时，请显式使用 `defineComponent`：

```tsx
import { defineComponent, ref } from 'actview'

const Clickable = defineComponent(() => {
  const count = ref(0)
  return () => <button onClick={() => count.value++}>{count.value}</button>
})
```

### 转换结果

对被包装的函数，编译器把：

```tsx
function App(props: { message: string }) {
  return <div>{props.message}</div>
}
```

改写为：

```tsx
import { defineComponent } from 'actview'

const App = defineComponent(
  function (props) {
    return () => <div>{props.message}</div>
  },
  'App',
)
```

- 原来的 setup 体保留下来；
- 末尾 `return <JSX />` 变成 `return () => <JSX />`，即返回渲染函数；
- `defineComponent` 收到组件名作为第二个参数；
- 文件内没有 `defineComponent` 导入时，插件会自动补上 `import { defineComponent } from 'actview'`；
- `export function` 变成 `export const`，`export default function` 保持默认导出；
- 函数上的 TypeScript 类型参数会保留；
- 嵌套的具名函数声明如果符合白名单规则，也会被独立处理。

自动包装只做这一种“函数体作为 setup、末尾 JSX 变成 render”的改写。需要任意 setup 逻辑、特殊控制流、异步 setup 或显式返回渲染函数时，请手写 `defineComponent`；手动调用本身不会被插件再次包装，其中的 JSX 仍由 JSX transform 正常降级。

```tsx
import { defineComponent } from 'actview'

const AsyncPage = defineComponent(async function AsyncPage() {
  const data = await loadData()
  return () => <div>{data.title}</div>
})
```

## 手动使用 Babel

自行组合 Babel 插件时，把 `defineComponentPlugin` 放在 JSX 插件之前：

```ts
import { transformSync } from '@babel/core'
import {
  createActviewJsxPlugin,
  defineComponentPlugin,
} from '@actview/compiler'

const result = transformSync(source, {
  filename: 'src/App.tsx',
  babelrc: false,
  configFile: false,
  parserOpts: { plugins: ['jsx', 'typescript'] },
  plugins: [defineComponentPlugin, createActviewJsxPlugin()],
})
```

- `defineComponentPlugin` 同时是 `@actview/compiler` 的默认导出；
- `createActviewJsxPlugin({ development: true })` 使用 `jsx-dev-runtime` 与 `jsxDEV`；不传时使用 `jsx-runtime` 与 `jsx` / `jsxs`；
- 示例中的文件名是 `.tsx`。如果直接处理 `.ts`，不要为其启用 JSX parser；JSX 应写在 `.tsx` 中。

## Babel 宿主辅助 API

主入口还导出共享的 Babel 宿主壳：

```ts
import {
  createBabelItem,
  createBabelTransform,
  isExcludedTransform,
  transformWithBabel,
} from '@actview/compiler'
```

| 导出 | 说明 |
| --- | --- |
| `createBabelTransform(plugin, options?)` | 预编译一个或多个 Babel 插件，返回可重复使用的 `(code, filename) => { code, map } \| null` |
| `createBabelItem(plugin)` | 把一个 Babel 插件预编译为可复用的 `PluginItem` |
| `transformWithBabel(code, filename, pluginItem, options?)` | 使用预编译插件转换单个文件；排除命中时返回 `null` |
| `isExcludedTransform(filename, options?)` | 根据排除规则判断文件是否应跳过转换 |

`options` 为 `BabelTransformOptions`，包含：

- `include?: Array<string | RegExp>`：白名单，配置后只有命中的文件才转换；
- `exclude?: Array<string | RegExp>`：黑名单，命中即跳过，优先级高于 `include`。

`node_modules` 硬排除优先于 `include` / `exclude`，始终不可覆盖。转换函数被排除时返回 `null`；成功时返回 `{ code, map }`，Babel 解析或转换抛出的错误会正常抛出。

```ts
import {
  createActviewJsxPlugin,
  createBabelTransform,
  defineComponentPlugin,
} from '@actview/compiler'

const transform = createBabelTransform(
  [defineComponentPlugin, createActviewJsxPlugin()],
  {
    include: [/src\//],
    exclude: [/\.test\.tsx$/],
  },
)

const result = transform(source, 'src/App.tsx')
```

## 编译器导出

### @actview/compiler

| 导出 | 说明 |
| --- | --- |
| `defineComponentPlugin` | Babel 组件转换插件，也是包根的默认导出 |
| `createActviewJsxPlugin(options?)` | 创建 ActView JSX 转换插件，选项为 `{ development?: boolean }` |
| `createBabelTransform` | 创建可复用的 Babel 转换函数 |
| `createBabelItem` | 创建可复用的 Babel 插件项 |
| `transformWithBabel` | 使用预编译插件转换单个文件 |
| `isExcludedTransform` | 判断文件是否被排除 |

相关类型包括 `BabelHostResult`、`BabelTransformOptions`、`ActviewJsxPluginOptions`。

### @actview/compiler/vite

| 导出 | 说明 |
| --- | --- |
| `actviewPlugin` | Vite 插件工厂，同时也是默认导出 |

## 边界：没有 scoped CSS 编译器

当前 `@actview/compiler` **不提供 scoped CSS 插件**：它不处理 `<style scoped>`，不注入样式，也不改写 class 或生成作用域选择器。

运行时默认把 `data-v-*` 作为根节点属性透传白名单中的一项，与 `class`、`style` 一起合并到组件的唯一根节点。这只是运行时的**属性继承**能力，不是 CSS 作用域实现，也不等于 scoped CSS 编译器。如果需要样式隔离，请使用 CSS Modules、独立样式方案或自行构建编译插件。

## 下一步

- [渲染函数与 JSX](./render-function)：setup / render 拆分与 JSX 运行时
- [渲染机制](./rendering-mechanism)：根节点属性合并与 patch / diff
- [API：编译器](/api/compiler)：编译器 API 速查
- [API：渲染函数与 JSX](/api/render-function)
