---
description: 从零配置 ActView 项目，编写并运行第一个响应式组件。
---

# 快速上手 {#quick-start}

本节介绍使用官方 CLI 创建项目，以及从空项目手动配置的方式。需要 Node.js 22.11 或更高版本，以及 pnpm / npm 等包管理器。

## 使用 CLI 创建项目（推荐）

无需全局安装，通过 npm 包名调用官方脚手架：

```bash
npx @actview/cli init my-app
cd my-app
pnpm dev
```

初始化会询问是否启用 `@actview/router` 和 `@actview/store`、使用哪个包管理器以及是否立即安装依赖。选择“不立即安装”时，请在启动开发服务器前执行对应的安装命令。

`@actview/cli` 是 npm 包名；只有全局安装后，才可以直接使用 `actview` 命令。更多选项见[命令行工具](./cli)。

如果从空项目手动配置，按下面步骤操作。

## 安装依赖

```bash
pnpm add actview @actview/jsx
pnpm add -D @actview/compiler vite typescript
```

| 包 | 用途 |
| --- | --- |
| `actview` | `createApp`、`ref`、`reactive` 等统一公共入口 |
| `@actview/jsx` | JSX 运行时与全局 JSX 类型 |
| `@actview/compiler` | 组件转换与 Vite 插件 |

## 配置 Vite

```ts [vite.config.ts]
import { defineConfig } from 'vite'
import { actviewPlugin } from '@actview/compiler/vite'

export default defineConfig({
  plugins: [actviewPlugin()],
})
```

`actviewPlugin` 负责组件自动转换与 JSX 降级。插件选项与转换规则见 [编译器 API](/api/compiler)。

## 配置 TypeScript

```json [tsconfig.json]
{
  "compilerOptions": {
    "target": "es2023",
    "module": "esnext",
    "lib": ["ES2023", "DOM"],
    "types": ["vite/client"],
    "strict": true,
    "moduleResolution": "bundler",
    "verbatimModuleSyntax": true,
    "noEmit": true,
    "skipLibCheck": true,
    "jsx": "react-jsx",
    "jsxImportSource": "@actview/jsx"
  },
  "include": ["src"]
}
```

`jsxImportSource` 指向 `@actview/jsx` 后，原生元素、事件和组件 props 都使用 ActView 的 JSX 类型。JSX 应写在 `.tsx` / `.jsx` 文件中；`.ts` 只启用 TypeScript parser，以避免把 `<T>` 泛型箭头误判为 JSX。

## 入口文件

```html [index.html]
<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ActView App</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

```tsx [src/main.tsx]
import { createApp } from 'actview'
import { App } from './App'

createApp(App).mount('#app')
```

## 第一个组件

```tsx [src/App.tsx]
import { ref } from 'actview'

export function App() {
  const count = ref(0)

  return (
    <div>
      <h1>你好，ActView</h1>
      <p>计数：{count.value}</p>
      <button onClick={() => count.value++}>+1</button>
    </div>
  )
}
```

启动开发服务器并打开页面，点击按钮会更新计数。链路是：

```text
count.value++ → 响应式 trigger → 组件 render → VNode diff → DOM 更新
```

::: warning 显式读取 `.value`
JSX 和 props 不会自动解包 ref。在渲染代码、事件回调和组合式函数中都需要写 `count.value`。
:::

## 组件与 Props

函数组件的第一个参数就是 props：

```tsx [src/Greeting.tsx]
export function Greeting(props: { name: string }) {
  return <p>你好，{props.name}！</p>
}
```

```tsx [src/App.tsx]
import { ref } from 'actview'
import { Greeting } from './Greeting'

export function App() {
  const name = ref('ActView')

  return (
    <div>
      <Greeting name={name.value} />
      <input value={name.value} onChange={(e) => (name.value = e.target.value)} />
    </div>
  )
}
```

父组件重新渲染时会增量更新子组件 props，子组件只重新执行 render，setup 不会重跑。更多细节见 [Props](./components/props)。

## 条件与列表

没有 `v-if` / `v-for`，直接使用表达式：

```tsx
import { reactive, ref } from 'actview'

export function TodoList() {
  const showSummary = ref(true)
  const todos = reactive([
    { id: 1, text: '学习 ActView', done: false },
    { id: 2, text: '编写文档', done: true },
  ])

  return (
    <div>
      {showSummary.value && <p>共 {todos.length} 项</p>}
      <ul>
        {todos.map((todo) => (
          <li key={todo.id} class={todo.done ? 'done' : ''}>
            <input
              type="checkbox"
              checked={todo.done}
              onChange={(e) => (todo.done = e.target.checked)}
            />
            {todo.text}
          </li>
        ))}
      </ul>
      <button onClick={() => (showSummary.value = !showSummary.value)}>
        显示/隐藏统计
      </button>
    </div>
  )
}
```

列表项应使用稳定唯一的 `key`。详见 [条件渲染](./essentials/conditional) 与 [列表渲染](./essentials/list)。

## 全局配置

`createApp` 返回的实例提供 `setConfig`、`use`、`setContext`、`mount` 等方法：

```ts
const app = createApp(App, { message: 'from root props' })

app.setConfig({
  inheritAttrs: ['class', 'style', 'data-v-*'],
})

app.mount('#app')
```

`inheritAttrs` 默认开启，白名单为 `class`、`style` 与 `data-v-*`。被选中的属性会保留在组件 props 中，同时合并到唯一根节点。详见 [根节点属性透传](./components/attrs-fallthrough)。

## 构建

在 `package.json` 中配置通常的 Vite 脚本即可：

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  }
}
```

框架本身不需要额外的运行时代码生成步骤；所有组件转换和 JSX 降级都由 Vite 插件完成。

## 下一步

- [响应式基础](./essentials/reactivity)：掌握 `ref`、`reactive`、`watch`
- [组件基础](./components/component-basics)：setup、render、props 与 children
- [服务端渲染](./scaling-up/ssr)：输出静态 HTML 并水合
- [API 参考](/api/application)：完整接口速查
