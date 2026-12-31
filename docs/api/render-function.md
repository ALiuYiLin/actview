---
description: 渲染函数与 JSX API：@actview/jsx 运行时、VNode、类型、事件与底层 render/patch/unmount。
---

# 渲染函数与 JSX {#render-function}

ActView 组件由 `setup` 返回渲染函数；JSX 由编译器降级为对 `@actview/jsx` 运行时函数的调用。大多数应用只需写 JSX 和 `createApp`，本页记录 JSX 运行时、VNode 结构以及底层渲染 API 的当前行为。

## 渲染函数与 defineComponent

手动定义组件时，传给 `defineComponent` 的函数是 `setup`：它在组件挂载时执行一次，并返回一个渲染函数。渲染函数会在依赖变化时重新执行。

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

编译器自动包装的组件函数会生成相同形态：例如 `function Box() { return <div /> }` 会转换为 `defineComponent(function () { return () => <div /> }, "Box")`。如果组件使用异步 `setup`、返回渲染函数，或需要提前 `return` 等不受自动包装规则支持的写法，直接手写 `defineComponent` 即可绕过编译器规则（JSX 仍会正常编译）。

## JSX 自动运行时

在 `tsconfig.json` 中设置自动 JSX 运行时后，编辑器与 JSX 类型检查使用 ActView 的 VNode：

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@actview/jsx"
  }
}
```

编译器会把 JSX 编译为 `@actview/jsx/jsx-runtime` 的 `jsx` / `jsxs` 调用；开发模式使用 `@actview/jsx/jsx-dev-runtime` 的 `jsxDEV`。这些运行时入口不需要在 `tsx` 文件中手动导入。

`@actview/jsx` 包根导出：

| 导出 | 说明 |
| --- | --- |
| `jsx(type, props, maybeKey?)` | automatic JSX 运行时入口，返回 VNode |
| `jsxs(type, props, maybeKey?)` | 多子节点使用的运行时入口，返回 VNode |
| `jsxDEV(type, props, maybeKey?, ...)` | 开发运行时入口，接受 `jsxDEV` 的附加参数 |
| `createElement(type, config, ...children)` | 经典元素创建函数 |
| `isValidElement(obj)` | 判断对象是否为 ActView VNode |
| `Fragment` | Fragment 符号 |
| `ACTVIEW_ELEMENT_TYPE` / `ACTVIEW_FRAGMENT_TYPE` | 元素 / Fragment 的符号常量 |

`ACTVIEW_ELEMENT_TYPE` 等于 `Symbol.for('actview.element')`，`ACTVIEW_FRAGMENT_TYPE` 等于 `Symbol.for('actview.fragment')`。`Fragment` 也等于 `ACTVIEW_FRAGMENT_TYPE`。

以生产运行时为例：

```ts
import { ACTVIEW_ELEMENT_TYPE, Fragment, jsx, jsxs } from '@actview/jsx'

const vnode = jsx('div', { class: 'card', children: 'hello' })
vnode.type // 'div'
vnode.$$typeof === ACTVIEW_ELEMENT_TYPE // true

const fragment = jsxs(Fragment, {
  children: [jsx('span', { children: 'a' }), jsx('span', { children: 'b' })],
})
```

`jsx` / `jsxs` 会把 `props` 中的 `key` 取出放到 VNode 顶层的 `key` 字段（字符串化）；`ref` 同样会被取出，不进入 `props`。

## createElement()

经典形式的元素创建函数，适合没有 JSX 编译的场景或手写 VNode：

```ts
function createElement(type, config, ...children): VNode
```

```ts
import { createElement } from '@actview/jsx'

const vnode = createElement('p', { class: 'hi' }, 'hello')
const componentVNode = createElement(MyComponent, { name: 'a' }, child1, child2)
```

`config` 会被复制为 props；其中一个子节点写入 `props.children`，多个子节点写入数组。`key` 和 `ref` 从 props 中分离到 VNode 顶层。

## Fragment 与 isValidElement()

`Fragment` 用来返回多个根节点，本身不产生宿主 DOM 节点。

```tsx
import { Fragment } from '@actview/jsx'

const list = (
  <Fragment>
    <li>一</li>
    <li>二</li>
  </Fragment>
)
```

`isValidElement` 检查对象的 `$$typeof` 是否等于 `ACTVIEW_ELEMENT_TYPE`：

```ts
import { createElement, isValidElement } from '@actview/jsx'

isValidElement(createElement('div', null)) // true
isValidElement({}) // false
```

## VNode 结构

`@actview/jsx` 导出的 `VNode` 类型描述如下：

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

- `$$typeof` 为 `ACTVIEW_ELEMENT_TYPE`（`Symbol.for('actview.element')`）。
- `type` 可以是原生标签字符串、`Fragment` 符号、用户组件函数或 `Component` 对象。
- `key` 参与同级 VNode 的 diff；`ref` 单独保存，不进入 props。
- `el` 在挂载后指向对应的真实 DOM；Fragment 等没有自身宿主节点的 VNode，其 `el` 可能为 `null`。

### ref 语义

JSX 运行时**不会自动解包 ref**：

- props 中的 ref 原样传递，子组件需要读取 `props.n.value` 或使用 `unref(props.n)`；
- children 中的 ref 也不会自动解包，文本请显式写 `{text.value}`；
- `<Child n={count} />` 传入 ref 对象，`<Child n={count.value} />` 传入当前值。

```ts
import { ref } from 'actview'
import { jsx } from '@actview/jsx'

const count = ref(1)
const vnode = jsx(Child, { n: count })

vnode.props?.n === count // true，传入的是 ref 本体
```

`ref` 属性是 VNode 的保留字段：元素上的 ref 指向 DOM，组件上的 ref 指向组件实例；`key` 与 `ref` 都不会传给 `setup`。

## 事件

事件 props 使用 camelCase，例如 `onClick`、`onInput`、`onMouseDown`；不要使用 HTML 的小写 `onclick` 写法。JSX 类型声明提供的是 camelCase 形式。

- 事件回调接收浏览器原生 DOM 事件对象，没有合成事件包装。
- 支持 `Capture` 与 `Passive` 后缀，例如 `onClickCapture`、`onScrollPassive`。
- `FormEvent` 是从 `@actview/jsx` 导出的**非泛型**事件类型，适用于 `onInput`、`onChange`、`onSubmit` 等表单事件；其 `target` 上带有 `value: string` 与 `checked: boolean`。
- 对 `input` / `textarea`，`onChange` 监听的是浏览器 `input` 事件；`select` 使用 `change`。

示例：

```tsx
<input value={text.value} onInput={(event) => (text.value = event.target.value)} />
<button onClick={() => count.value++}>增加</button>
```

## Props、children 与根节点属性

- `setup` 收到传入的全部 props（`key` / `ref` 除外），没有单独的 props 声明或运行时校验。
- 客户端组件实例上的 props 是 `shallowReactive` 代理：顶层 prop 变化可被 `computed` / `watch` / 渲染函数追踪；嵌套对象不会被递归代理（除非该对象自身是响应式的）。
- `children` 是普通 props 的一部分，没有具名插槽（named slots）API。
- 默认会把 `class`、`style` 与所有 `data-v-*` 属性合并到组件的**唯一根节点**；这些属性仍保留在组件的 props 中。多根节点或无法确定唯一根节点时不会自动透传。可通过 `createApp(...).setConfig({ inheritAttrs })` 修改白名单或设为 `false` 关闭。

```tsx
// 父组件传入的 class / style 会合并到 Card 的唯一根节点
<Card class="external" style={{ color: 'red' }}>
  <p>内容</p>
</Card>
```

ActView 核心不提供内置路由或状态管理 API，也没有具名插槽；这些能力需要由应用或独立包实现。

## 类型

以下类型从 `@actview/jsx` 导入：

```ts
import type { Component, ComponentFunction, PropsOf, VNode } from '@actview/jsx'
```

| 类型 | 说明 |
| --- | --- |
| `Component<P = any>` | 编译产物与 `defineComponent` 返回值的统一组件视图。运行时是 `{ __setup, name? }` 对象；类型层提供调用签名，便于作为 JSX 标签使用 |
| `ComponentFunction<P = any>` | 用户源码中（编译前）的普通组件函数：`(props: P) => any` |
| `PropsOf<T>` | 从 `Component` 或 `ComponentFunction` 推导 props 类型 |
| `VNode<Type = VNodeTypes>` | VNode 描述对象 |

`VNode`、`Component`、`ComponentFunction`、`PropsOf` 没有从 `actview` 聚合入口导出；需要这些类型时请从 `@actview/jsx` 导入。`defineComponent` 的返回类型是 `Component<...>`。

## 手动渲染与底层 API（高级）

应用代码优先使用 `createApp`：

```ts
import { createApp } from 'actview'
import { App } from './App'

createApp(App).mount('#app')
```

底层渲染函数由 `@actview/runtime-dom` 包根导出，供兄弟包与高级场景使用；它们**不由 `actview` 聚合导出**：

```ts
import { mountVNode, patch, render, unmount } from '@actview/runtime-dom'
```

| 函数 | 说明 |
| --- | --- |
| `render(vnode, container)` | 把 VNode 挂载到容器，等价于 `patch(null, vnode, container)` |
| `patch(oldVNode, newVNode, container)` | 在容器中更新已有 VNode：`type` 与 `key` 相同时复用并递归更新，否则替换 |
| `unmount(vnode)` | 卸载 VNode；组件会执行完整的卸载生命周期 |
| `mountVNode(vnode, container)` | 挂载分派入口；额外接受内部父实例、锚点、水合上下文等参数 |

```ts
import { createElement } from '@actview/jsx'
import { patch, render, unmount } from '@actview/runtime-dom'

const container = document.querySelector('#app')!

const oldVNode = createElement('p', null, '旧内容')
render(oldVNode, container)

const newVNode = createElement('p', null, '新内容')
patch(oldVNode, newVNode, container)

unmount(newVNode)
```

`@actview/runtime-dom` 的包根还导出 `patchChildren`、`patchProps`、`applyRef`、`unmountChildren`、`hydrateRoot`、`hydrateChildren` 等内部运行时能力；这些 API 的参数包含内部实例 / 锚点 / 水合游标等概念，不保证作为公共 API 使用。日常挂载与更新应通过 `createApp`，水合通过 `createApp(...).mount(container, { hydrate: true })`。

::: warning 不要从 @actview/core 导入
ActView 当前不存在 `@actview/core` 包。旧代码中的 `render` / `patch` / `unmount` 导入应改到 `@actview/runtime-dom`，JSX 工厂改从 `@actview/jsx` 导入，应用级 API 从 `actview` 导入。
:::

## 下一步

- [指南：渲染函数与 JSX](/guide/in-depth/render-function)：渲染函数的使用场景与 VNode 更新流程
- [API：应用实例](./application)：`createApp` 与 `App.mount`
- [API：内置组件](./built-in-components)：内置组件及其 props
- [API：服务端渲染](./ssr)：VNode 的 SSR 序列化与水合
