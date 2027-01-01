# @actview/compiler

ActView 编译器：

- 主入口：Babel `defineComponent` 转换插件、官方 JSX transform 封装与共享 Babel 宿主壳
- `@actview/compiler/vite`：Vite 适配插件

组件转换产物从 `actview` 导入 `defineComponent`；JSX 由 Babel 官方
`@babel/plugin-transform-react-jsx` 降级到 `@actview/jsx/jsx-runtime`，
开发模式使用 `@actview/jsx/jsx-dev-runtime`。

## 组件自动转换规则

只自动包装以下函数声明形态（函数名需 PascalCase）：

- `function App() { return <JSX /> }` / `export function App() { return <JSX /> }`
- `const App = function () { return <JSX /> }`（`const`，函数表达式）
- `export default function App() { return <JSX /> }`

上述候选函数必须满足：函数自身只有一个末尾 `return`，且 `return` 参数直接是
`JSXElement` 或 `JSXFragment`；不满足时编译报错。箭头函数、匿名默认导出函数、
async/generator 等形态不包装。条件渲染应写在 JSX 内部，例如
`return <>{condition ? <A /> : <B />}</>`。

`defineComponentPlugin` 必须在 JSX transform 之前运行，否则原始 JSX 已降级为
`_jsx()` 调用，严格规则无法识别组件。

## props 解构转换

自动包装的组件函数、以及手动 `defineComponent` 的内联函数和 options `setup` 中，
setup 顶层的 `const` 对象 props 解构会被编译器转换为响应式读取：

```tsx
export function Button(props: ButtonProps) {
  const {
    variant = 'default',
    class: className,
    children,
    ...rest
  } = props

  return <button {...rest} class={className}>{children}</button>
}
```

编译器将绑定改写为 `useProp` / `useProps` 派生值，并改写组件体内的引用，
包括对象简写和用作 JSX 标签的组件 prop。默认值只在 prop 为 `undefined` 时
生效且惰性求值；`rest` 会随 props 增删动态变化。

当前仅处理函数体顶层的 `const` 对象解构，并支持静态属性、别名和 `rest`。
嵌套解构、动态计算属性名、解构绑定重新赋值，以及默认值引用自身或后面的
绑定会编译报错。`let` / `var` 与函数参数解构暂不转换。

## 使用

直接使用 Babel 时需要按顺序组合两个插件：

```ts
import { transformSync } from '@babel/core'
import { defineComponentPlugin, createActviewJsxPlugin } from '@actview/compiler'

const result = transformSync(code, {
  filename: 'App.tsx',
plugins: [defineComponentPlugin, createActviewJsxPlugin()],
parserOpts: { plugins: ['jsx', 'typescript'] },
})
```

> `.ts` 文件请只用 `typescript` parser（避免 `<T>` 泛型箭头被 JSX parser 误判）；
> `createBabelTransform` 已自动处理这一规则。

Vite 项目通常只需要：

```ts
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({ plugins: [actviewPlugin()] })
```

`actviewPlugin` 会自动组合组件转换与官方 JSX transform，并根据 Vite 的
`serve` / `development` 模式切换 `jsxDEV`。

## 开发

```bash
pnpm build   # Rollup 打包 dist
pnpm test    # 根目录 vitest
```

## License

MIT
