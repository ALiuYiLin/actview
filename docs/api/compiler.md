---
description: 编译器 API：@actview/compiler 的 Vite 插件、defineComponent 转换、JSX 转换与 Babel 宿主辅助。
---

# 编译器 API {#compiler}

`@actview/compiler` 负责两件事：

1. 把符合规则的组件函数包装为 `defineComponent(...)`；
2. 把 JSX 降级为 `@actview/jsx` 自动运行时的调用。

组件包装必须在 JSX 降级之前执行，否则源码中的 JSX 已被改写为 `_jsx()` 调用，严格规则无法再识别组件。Vite 插件已经按正确顺序组合了两个转换。

包根入口是 `@actview/compiler`，Vite 适配入口是 `@actview/compiler/vite`。ActView **不提供 `@actview/plugin` 包**。

## Vite 插件

```ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
})
```

`actviewPlugin` 同时是 `@actview/compiler/vite` 的命名导出和默认导出。

### 选项

| 选项 | 类型 | 说明 |
| --- | --- | --- |
| `babel` | `BabelTransformOptions` | 透传给 Babel 宿主壳，支持 `include` / `exclude`（规则为 `Array<string \| RegExp>`）；`node_modules` 始终硬排除 |
| `development` | `boolean` | 是否使用开发运行时 `jsxDEV`；未指定时，Vite 的开发服务器（`command === 'serve'`）或 `mode === 'development'` 时启用，其余情况关闭 |

`actviewPlugin` 的插件名是 `actview-transform`，并设置 `enforce: 'pre'`，以保证在 esbuild 处理前运行。它处理 `.tsx`、`.ts`、`.js` 文件（会先去掉模块 id 上的查询串，如 HMR 的 `?t=`）。

### node_modules 排除

Babel 宿主壳对路径中包含 `node_modules` 段的文件执行**硬排除**，`include` 等规则无法覆盖：

```ts
isExcludedTransform('node_modules/pkg/App.tsx') // true
isExcludedTransform('src/App.tsx') // false（默认不排除）
```

如果需要在消费者项目中现场编译 `node_modules` 下的源码分发库包，应在 Vite / Rollup 配置中把该包 alias 到源码目录，并配合 `optimizeDeps.exclude`，使转换时的文件路径不再包含 `node_modules` 段。

### 文件扩展名与解析模式

- `.tsx`：启用 JSX + TypeScript 解析。
- `.ts`：按纯 TypeScript 解析，避免 `<T>(x: T) => x` 这类泛型箭头被 JSX 解析器误判；**JSX 必须写在 `.tsx` 文件中**。
- `.js`：启用 JSX + TypeScript 解析。
- 当前 Vite 插件不处理 `.jsx`。

## 组件自动转换规则

只自动包装以下四种函数声明形态，且函数名必须以大写字母开头（PascalCase）：

```tsx
// 1. function 声明
function App() {
  return <div>App</div>
}

// 2. export function 声明
export function Page() {
  return <div>Page</div>
}

// 3. const + 函数表达式（仅 const）
const Panel = function () {
  return <div>Panel</div>
}

// 4. export default + 具名函数声明
export default function Root() {
  return <div>Root</div>
}
```

候选函数还必须满足：

- 函数体必须是块体函数，不能是表达式体；
- 函数自身**只有一个 `return`**，且它必须是函数体的最后一条语句；嵌套函数中的 `return` 不计入；
- `return` 的参数必须直接是 JSX 元素（`<JSX />`）或 JSX Fragment（`<></>`）；括号包裹仍可识别；
- 不满足规则时直接编译报错（带代码帧），不会静默跳过。

例如，以下写法都会报错：

```tsx
// 早退 return
function A(props) {
  if (props.ok) return <A />
  return <B />
}

// return 参数不是直接的 JSX 字面量
function B(props) {
  return props.ok ? <A /> : <B />
}
function C() {
  const view = <div />
  return view
}
function D() {
  return <div /> as JSX.Element
}
function E() {
  return () => <div />
}
```

条件渲染应写在 JSX 内部：

```tsx
function App(props) {
  return <>{props.ok ? <A /> : <B />}</>
}
```

以下形态**不会被包装，也不会报错**：

- 箭头函数（表达式体或块体）；
- 匿名默认导出函数、默认导出箭头函数；
- `async` 函数与 generator 函数；
- `let` / `var` 函数表达式；
- `export const App = function () { ... }`（`export const` 不在白名单中）；
- 对象方法（如 `{ App() { return <div /> } }`）；
- 作为高阶组件参数传入的函数（如 `memo(function App() { ... })`）；
- 已经被 `defineComponent(...)` 包裹的函数（不会重复包装）。

需要自动包装 `export const` 形式的组件时，可以先写 `const` 再导出：

```tsx
const App = function () {
  return <div>App</div>
}

export { App }
```

### 转换结果

被包装的组件函数会从“一个末尾 `return <JSX />`”转换为“`return () => <JSX />`”，再由 `defineComponent` 包装，并自动传入组件名。若文件中没有名为 `defineComponent` 的导入，插件会补上：

```ts
import { defineComponent } from 'actview'
```

转换前：

```tsx
function App(props: { message: string }) {
  return <div>{props.message}</div>
}
```

转换后的逻辑形态（省略 JSX 降级细节）：

```ts
import { defineComponent } from 'actview'

const App = defineComponent(
  function (props) {
    return () => <div>{props.message}</div>
  },
  'App',
)
```

`export function` 会变成 `export const`；`export default function App` 会保持默认导出，并传入函数名 `"App"`。函数上的类型参数会保留。

### 手动 defineComponent

以下情况应直接调用 `defineComponent`，不要依赖自动包装：

- 需要异步 `setup`（编译器不会包装 async 函数）；
- `setup` 返回渲染函数，或 `return` 的不是直接 JSX（例如提前 `return`、三元表达式、变量等）；
- 组件声明形态不在白名单中（箭头函数、匿名默认导出、`export const` 等）。

仅仅是在末尾 `return` 之前写 `const`、`if`、循环或嵌套函数并不需要手写 `defineComponent`：只要函数自身只有一个末尾 `return`，且其参数直接是 JSX，这些 `setup` 语句是允许的。

```tsx
import { defineComponent } from 'actview'

const AsyncPage = defineComponent(async function AsyncPage() {
  const data = await loadData()
  return () => <div>{data.title}</div>
})
```

手动 `defineComponent(...)` 调用本身不会被插件再次包装；其中的 JSX 仍会由 JSX transform 正常降级。

## 手动使用 Babel

需要自己组合 Babel 插件时，务必让 `defineComponentPlugin` 排在 JSX 转换插件之前：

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

- `defineComponentPlugin` 是组件转换插件；它同时是 `@actview/compiler` 的默认导出。
- `createActviewJsxPlugin(options?)` 固定使用 automatic runtime 与 `importSource: '@actview/jsx'`，标准 JSX 语义交给 Babel 官方 JSX transform。
- `createActviewJsxPlugin({ development: true })` 使用 `jsx-dev-runtime` 与 `jsxDEV`；不传时使用 `jsx-runtime` 与 `jsx` / `jsxs`。
- 示例中的 `filename` 是 `.tsx`；`.ts` 文件中应只使用 `typescript` parser，并避免在 `.ts` 中写 JSX。

## 编译器导出

### @actview/compiler

| 导出 | 说明 |
| --- | --- |
| `defineComponentPlugin` | Babel 组件转换插件，也是包根的默认导出 |
| `createActviewJsxPlugin(options?)` | 创建 ActView JSX 转换插件；选项为 `{ development?: boolean }` |
| `createBabelTransform(plugin, options?)` | 预编译一个或多个 Babel 插件，返回可重复使用的转换函数 |
| `createBabelItem(plugin)` | 把一个 Babel 插件预编译为可复用的 ConfigItem |
| `transformWithBabel(code, filename, pluginItem, options?)` | 使用预编译插件转换单个文件 |
| `isExcludedTransform(filename, options?)` | 根据排除规则判断文件是否跳过转换 |
| `BabelTransformOptions`、`BabelHostResult`、`ActviewJsxPluginOptions`（类型） | 宿主选项、转换结果与 JSX 插件选项的类型 |

### @actview/compiler/vite

| 导出 | 说明 |
| --- | --- |
| `actviewPlugin` | Vite 插件工厂；同时也是默认导出 |

## Babel 宿主辅助 API

`createBabelTransform`、`createBabelItem`、`transformWithBabel` 与 `isExcludedTransform` 共用同一套排除规则和 Babel 宿主参数。

```ts
function createBabelTransform(plugin, options?)
function createBabelItem(plugin)
function transformWithBabel(code, filename, pluginItem, options?)
function isExcludedTransform(filename, options?): boolean
```

- `plugin`：Babel 插件（如 `defineComponentPlugin` 或 `createActviewJsxPlugin()` 的返回值），也可以是数组。
- `pluginItem`：`createBabelItem()` 的返回值。
- `options`：`BabelTransformOptions`，包含 `include?: Array<string | RegExp>` 与 `exclude?: Array<string | RegExp>`。
- 排除命中时，转换函数返回 `null`；成功时返回 `{ code, map }`（`BabelHostResult`）。
- `include` 为白名单：配置后只有命中的文件才转换；`exclude` 为黑名单：命中即跳过，优先级高于 `include`。
- `node_modules` 硬排除始终优先于 `include` / `exclude`，不可通过配置覆盖。

使用示例：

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
// result: { code, map } | null
```

需要复用单个 Babel ConfigItem 时：

```ts
import {
  createBabelItem,
  defineComponentPlugin,
  isExcludedTransform,
  transformWithBabel,
} from '@actview/compiler'

const item = createBabelItem(defineComponentPlugin)

if (!isExcludedTransform('src/App.tsx')) {
  const result = transformWithBabel(source, 'src/App.tsx', item)
}
```

## 限制与注意事项

- **不实现 scoped CSS**：编译器不处理 `<style scoped>`、样式注入或 class 改写。运行时的 `data-v-*` 只是根节点属性继承默认白名单中的一项（与 `class`、`style` 一起），不是 CSS 作用域实现。
- `.ts` 按纯 TypeScript 解析；需要 JSX 时请使用 `.tsx`。
- `include` / `exclude` 只决定源码转换范围，不能绕过 `node_modules` 硬排除。
- 只能自动识别上述四种组件声明形态；其他写法请手动 `defineComponent` 或改用受支持的形式。

## 下一步

- [指南：编译器与构建](/guide/in-depth/compiler)：构建管线与插件工作方式
- [指南：渲染函数与 JSX](/guide/in-depth/render-function)：`defineComponent` 与 `setup` 的渲染函数模式
- [API：渲染函数与 JSX](./render-function)：JSX 运行时与 VNode 结构
- [API：内置组件](./built-in-components)：内置组件的 props 与行为
