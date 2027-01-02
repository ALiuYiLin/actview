---
env: dev
description: 渲染函数与 JSX API：@actview/jsx 运行时、VNode 结构、setup 与 render 的拆分，以及底层 render/patch/unmount。
---

# 渲染函数与 JSX {#render-function}

ActView 不使用模板语法。组件在 `setup` 中创建状态与副作用，并返回一个**渲染函数**；渲染函数返回 JSX，JSX 由 `@actview/jsx` 的运行时函数构造成 VNode。大多数应用只需要写 JSX 和 `createApp`，本页解释这些 API 背后的形态与边界。

```text
setup(props)          执行一次：创建 ref / reactive / computed / watch
  └─ return render    返回渲染函数
       └─ render()    依赖变化时重新执行，返回 VNode
            └─ JSX   由 @actview/jsx 工厂转换为 VNode
```

## setup 与 render 的拆分

手动定义组件时，`defineComponent` 接收的**函数是 setup**。它只在挂载时执行一次，并返回渲染函数（或解析为渲染函数的 Promise）：

```tsx
import { defineComponent, ref } from 'actview'

const Counter = defineComponent(function Counter() {
  const count = ref(0)

  return () => (
    <button onClick={() => count.value++}>
      计数：{count.value}
    </button>
  )
})
```

也可以使用对象形式，显式区分 `setup` 与设置逻辑：

```tsx
import { defineComponent, ref } from 'actview'

const Greeting = defineComponent({
  name: 'Greeting',
  setup(props: { name: string }) {
    const upper = ref(props.name.toUpperCase())
    return () => <p>你好，{upper.value}</p>
  },
})
```

`defineComponent` 返回一个运行时为 `{ __setup: setup, name? }` 的组件对象；JSX 把它当作组件标签。公共类型只有一个视图 `Component`，同时兼容用户侧普通函数 `ComponentFunction`。旧的 `ComponentType` / `ComponentObject` 名称已经不存在。

编译器会自动完成最常见的“函数体就是 setup，末尾直接返回 JSX”的改写。例如：

```tsx
// 源码
function Box(props: { label: string }) {
  return <span>{props.label}</span>
}
```

编译器把末尾的 `return <span>` 改写为返回渲染函数，并在外层包上 `defineComponent`：

```tsx
import { defineComponent } from 'actview'

const Box = defineComponent(
  function (props) {
    return () => <span>{props.label}</span>
  },
  'Box',
)
```

这解释了 setup 与 render 的边界：`setup` 中的语句（创建状态、注册 watch、计算派生值）只运行一次；返回的渲染函数读取响应式数据，在依赖变化时由组件 effect 重新调用。

手动 `defineComponent` 可以绕过编译器的自动包装规则，适合需要显式配置、异步 setup 或需要在 setup 中返回任意渲染函数的组件。

::: warning 自动包装不接受所有写法
自动包装只识别特定的函数声明 / `const` 函数表达式形态，并要求函数自身只有一个末尾 `return`，且其参数直接是 JSX 元素或 Fragment。箭头函数、匿名默认导出函数、`async` / generator、对象方法、`let` / `var` 函数表达式都不包装；当前 `export const App = function () { ... }` 也不在白名单中。需要这些形态时，请直接手写 `defineComponent`。完整规则见 [编译器与构建](./compiler)。
:::

## JSX 运行时：@actview/jsx

在 `tsconfig.json` 中配置 automatic runtime：

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@actview/jsx"
  }
}
```

编译器会把 JSX 降级为运行时调用：

- 生产模式：`@actview/jsx/jsx-runtime` 的 `jsx` / `jsxs`；
- 开发模式：`@actview/jsx/jsx-dev-runtime` 的 `jsxDEV`。

Vite 插件会根据开发服务器 / 模式自动选择 `jsxDEV`。这些运行时函数由编译器导入，业务 `.tsx` 文件中通常不需要手写。

`@actview/jsx` 包根导出：

| 导出 | 说明 |
| --- | --- |
| `jsx(type, props, maybeKey?)` | automatic runtime 入口，返回 VNode |
| `jsxs(type, props, maybeKey?)` | 多子节点入口；当前实现与 `jsx` 使用同一工厂 |
| `jsxDEV(type, props, maybeKey?, ...)` | 开发运行时入口，兼容 React automatic runtime 的附加参数 |
| `createElement(type, config, ...children)` | 经典元素创建函数 |
| `isValidElement(obj)` | 检查对象的 `$$typeof` 是否为 ActView 元素符号 |
| `Fragment` | Fragment 符号，等于 `ACTVIEW_FRAGMENT_TYPE` |
| `ACTVIEW_ELEMENT_TYPE` | `Symbol.for('actview.element')` |
| `ACTVIEW_FRAGMENT_TYPE` | `Symbol.for('actview.fragment')` |

运行时入口会处理 `key` 与 `ref` 两个保留字段：`key` 放到 VNode 顶层，用于同级协调；`ref` 也放到 VNode 顶层，不进入 props。例如：

```ts
import { ACTVIEW_ELEMENT_TYPE, Fragment, jsx, jsxs } from '@actview/jsx'

const vnode = jsx('div', { id: 'card', children: 'hello' })
vnode.type // 'div'
vnode.$$typeof === ACTVIEW_ELEMENT_TYPE // true
vnode.props // { id: 'card', children: 'hello' }

const fragment = jsxs(Fragment, {
  children: [jsx('span', { children: 'a' }), jsx('span', { children: 'b' })],
})
fragment.type === Symbol.for('actview.fragment') // true
```

`createElement` 是经典形式，适合没有 JSX 编译器的手写场景：

```ts
import { createElement } from '@actview/jsx'

const vnode = createElement('p', { class: 'hi' }, 'hello')
const componentVNode = createElement(MyComponent, { name: 'a' }, child1, child2)
```

`config` 会被复制为 props，`key` / `ref` 从 props 中分离到 VNode 顶层；一个子节点写入 `props.children`，多个子节点写入数组。`isValidElement` 只检查 `$$typeof`，因此手写的 `{ $$typeof: ACTVIEW_ELEMENT_TYPE, type, key, ref, props }` 也会被视为合法 VNode。

`Text` 符号由 `@actview/runtime-core` 导出，值为 `Symbol.for('actview.text')`；文本 VNode 的 `props.text` 保存文本内容。`Fragment` 没有自己的宿主节点，多根组件通常返回 Fragment。

## VNode 结构

`@actview/jsx` 的 VNode 类型为：

```ts
interface VNode<Type = VNodeTypes> {
  $$typeof: symbol
  type: Type
  key: string | number | null
  ref: any
  props: Record<string, any> | null
  el?: Node | null
}
```

- `$$typeof` 是 `Symbol.for('actview.element')`。
- `type` 可以是标签字符串、Fragment 符号、Text 符号，或组件。组件运行时是 `{ __setup, name? }` 对象；未经编译的普通函数作为运行时兜底，也被视为 `setup`。
- `key` 是同级 VNode 的复用标识；`ref` 是模板引用，元素 ref 指向 DOM，组件 ref 指向组件实例。
- `props` 保存属性与 children。当前 children 的规范位置是 `props.children`；运行时读取 children 时会兼容旧产物上的 `__children` 字段。
- `el` 在挂载后指向真实 DOM。组件与 Fragment 可能没有单一根节点，因此不能假定 `vnode.el` 一定存在。
- 运行时内部还会写入 `component`、`appContext`、`__avChildren`、`__keepAlive`、`__transitionGroup` 等元数据，它们不属于需要手写的公共字段。

VNode 类型统一由一个 `Component` 视图承载：它同时是编译产物与 `defineComponent` 返回值的 JSX 标签类型；运行时对象不可直接调用。用户源码中未编译的组件函数类型是 `ComponentFunction`。类型可以从 `@actview/jsx` 导入：

```ts
import type { Component, ComponentFunction, PropsOf, VNode } from '@actview/jsx'
```

`VNode`、`Component` 等类型没有从 `actview` 聚合入口导出；需要时请从 `@actview/jsx` 导入。

## props、children 与 ref

组件收到的 props 是父组件传入的全部属性，`key` / `ref` 已被过滤；没有单独的 attrs 对象，也没有具名插槽 API。children 是普通 props 的一部分：

```tsx
function Card(props: any) {
  return (
    <section class="card">
      <header>{props.title}</header>
      <div>{props.children}</div>
    </section>
  )
}
```

客户端组件实例上的 props 是 `shallowReactive` 代理：

- 父组件更新 props 时，`updateProps` 增量写入代理，读取了相应 prop 的渲染函数、`computed` 或 `watch` 会响应；
- props 顶层属性可追踪，嵌套对象不会被递归代理（除非该对象自身是响应式对象）；
- `setup` 执行时暂停依赖收集，因此 `setup` 顶层直接读取 props 或把读取结果存入普通变量只是当次快照；需要响应式派生时使用 `computed(() => props.x)`、`useProp` / `useProps`，或在渲染函数中读取。组件 setup（自动编译函数或手动 `defineComponent` 的内联 setup）顶层的 `const { ... } = props` 解构例外：编译器会把它改写为响应式绑定。

默认情况下，白名单中的 `class`、`style` 与 `data-v-*` 会被镜像合并到组件的唯一根节点，同时仍保留在 props 中。合并发生在 render 完成后、根 VNode 进入 patch 前，由 `applyInheritAttrsToRoot` 完成。多根节点不自动合并，`app.setConfig({ inheritAttrs: false })` 可以关闭。详见 [根节点属性透传](/guide/components/attrs-fallthrough)。

**JSX 不会自动解包 props / children 中的 ref**：

```tsx
// 传 ref 本体：子组件读取 props.n.value 或 unref(props.n)
<Child n={count} />

// 传值：父组件在渲染期读取，这个读取同样建立响应式依赖
<Child n={count.value} />
```

`<Child>{text}</Child>` 中的 children 也不会自动取 `text.value`；需要文本时显式写 `{text.value}`。这与渲染函数中“ref 需要 `.value`”的规则一致，也与组件 props 的 shallow 语义一致。

## 事件

事件 props 使用 camelCase：`onClick`、`onInput`、`onMouseDown`。不要使用 HTML 的小写 `onclick` 形式。事件回调接收浏览器原生 DOM 事件对象，没有合成事件包装。

```tsx
<input
  value={text.value}
  onInput={(event) => (text.value = event.target.value)}
/>
<button onClick={() => count.value++}>增加</button>
```

- 支持 `Capture` / `Passive` 后缀，如 `onClickCapture`、`onScrollPassive`、`onScrollCapture`。
- 对 `input` / `textarea`，`onChange` 监听的是 `input` 事件；`select` 使用 `change`。
- `FormEvent` 是从 `@actview/jsx` 导出的**非泛型**事件类型，`target` 上带 `value: string` 与 `checked: boolean`，适用于 `onInput`、`onChange`、`onSubmit` 等属性。
- 事件函数是原生 DOM 事件；组件没有自动的 `emit` 声明机制，需要回调时直接作为 props 传入。

## 手动渲染：render / patch / unmount

日常挂载应使用 `createApp`：

```tsx
import { createApp } from 'actview'
import { App } from './App'

createApp(App).mount('#app')
```

`createApp` 的 `mount` 会创建根组件 VNode；非水合模式会先清空宿主容器，再调用渲染器。真正的底层渲染函数由 `@actview/runtime-dom` **包根入口**导出，供兄弟运行时包与高级场景使用。它们不由 `actview` 聚合入口导出，当前也不存在 `@actview/core` 包：

```ts
import { patch, render, unmount } from '@actview/runtime-dom'
import { createElement } from '@actview/jsx'

const container = document.querySelector('#app')!

const oldVNode = createElement('p', null, '旧内容')
render(oldVNode, container)

const newVNode = createElement('p', null, '新内容')
patch(oldVNode, newVNode, container)

unmount(newVNode)
```

| 函数 | 说明 |
| --- | --- |
| `render(vnode, container)` | 挂载一个 VNode，等价于 `patch(null, vnode, container)`；自身不清空容器 |
| `patch(oldVNode, newVNode, container)` | 对比并更新 VNode：`type` / `key` 相同则复用，否则替换 |
| `unmount(vnode)` | 卸载 VNode，递归移除 DOM 并执行组件卸载生命周期 |
| `mountVNode(vnode, container)` | 挂载分派入口；额外接受内部父实例、锚点、水合上下文等参数 |

这些根入口还导出 `patchChildren`、`patchProps`、`applyRef`、`unmountChildren`、`hydrateRoot`、`hydrateChildren` 等内部运行时能力。它们的参数包含实例、锚点或水合游标等内部概念，不保证作为稳定的公共 API。应用代码应优先使用 `createApp`，需要水合时使用 `createApp(App).mount(container, { hydrate: true })`。

::: warning 导入路径
- 应用级 API（`createApp`、`defineComponent`、`ref`、`nextTick` 等）：从 `actview` 导入。
- JSX 工厂与组件 / VNode 类型：从 `@actview/jsx` 导入。
- 底层 `render` / `patch` / `unmount`：从 `@actview/runtime-dom` 导入。
- `@actview/core` 当前不存在；不要把旧文档中的导入路径继续照搬。
:::

## nextTick

`nextTick(cb?)` 返回本轮响应式更新 flush 完成后的 Promise：

```tsx
import { nextTick, ref } from 'actview'

const count = ref(0)
count.value++

await nextTick()
// 组件已重新渲染，mounted / updated 等 post 队列钩子也已执行
```

`nextTick` 属于 `actview` 的公共 API，来自 `@actview/reactivity`；它等待的是已经排队的微任务刷新，不会额外创建一个新的渲染批次。

## 下一步

- [渲染机制](./rendering-mechanism)：组件 effect、patch / diff 与根节点合并的完整流程
- [响应式原理](./reactivity-in-depth)：track / trigger、computed、watch 与调度
- [编译器与构建](./compiler)：自动包装规则与 JSX 编译器
- [API：应用实例](/api/application)
- [API：渲染函数与 JSX](/api/render-function)
