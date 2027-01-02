---
env: dev
description: 深入渲染机制：VNode、组件更新、patch 与 diff，以及根节点属性合并和卸载流程。
---

# 渲染机制 {#rendering-mechanism}

ActView 的组件在挂载时执行一次 `setup`，`setup` 返回一个渲染函数；运行时用响应式 effect 包裹渲染函数。渲染函数读取响应式数据，生成 VNode 树；数据变化后组件 effect 重新执行，再由渲染器把新旧 VNode 树的差异应用到 DOM。

当前实现分为两层：**组件运行时**在 `@actview/runtime-core`，负责组件实例、props、调度与生命周期；**DOM 渲染器**在 `@actview/runtime-dom`，负责 VNode 分派、patch/diff、DOM 属性与事件。两者通过 renderer 注入的依赖协作，`runtime-core` 不直接操作 DOM。

:::mermaid
flowchart LR
  A["响应式数据写入"] --> B["trigger 标记依赖"]
  B --> C["queueJob 微任务去重"]
  C --> D["组件 render effect 重跑"]
  D --> E["render 生成新 VNode"]
  E --> F["applyInheritAttrsToRoot 根 VNode 合并"]
  F --> G["patch 对比新旧 VNode"]
  G --> H["最小 DOM 更新"]
:::

## VNode 的当前形状

JSX 工厂（`@actview/jsx`）和 `createElement` 返回的都是 VNode。公共形状如下：

```ts
interface VNode<Type = VNodeTypes> {
  $$typeof: symbol
  type: Type
  key: string | number | null
  ref: any
  props: Record<string, any> | null
  /** 挂载后指向真实 DOM；组件与 Fragment 可能为 null */
  el?: Node | null
}
```

- `$$typeof` 为 `Symbol.for('actview.element')`，对应 `@actview/jsx` 导出的 `ACTVIEW_ELEMENT_TYPE`。
- `type` 可以是原生标签字符串、Fragment 符号、文本符号，或组件。当前组件的运行时形状是 `{ __setup, name? }` 对象；手动 `defineComponent` 和 Babel 自动包装都会产出这种对象。公共组件类型统一为 `Component`，不再区分 `ComponentType` / `ComponentObject`。未经编译的裸函数仍可作为运行时兜底被当作 `setup` 执行。
- `key` 用于同级 VNode 的复用；`ref` 存在 VNode 顶层，不进入 props；`key` 与 `ref` 都不会传给 `setup`。
- children 是普通的 props 成员：`props.children`。`getChildren(vnode)` 会优先读取历史编译产物上的 `vnode.__children`，否则回退到 `props.children`。当前 JSX 工厂只写入 `props.children`。
- 渲染器在挂载后会补充 VNode 与组件实例的内部字段，例如 `component`、`appContext`、`__avChildren`（上次 diff 的 children 列表）、`__keepAlive` / `__transitionGroup` 元数据。
- Fragment 的符号是 `Symbol.for('actview.fragment')`；文本节点的符号是 `Symbol.for('actview.text')`，由 `@actview/runtime-core` 导出为 `Text`，文本 VNode 的 `props.text` 保存文本内容。

VNode 类型按下面的顺序分派（`resolveVNodeKind`）：

1. Fragment；
2. 文本；
3. 内置组件（`type.__builtin` 命中 `getBuiltin` 注册表）；
4. 普通组件（裸函数或带 `__setup` 的对象）；
5. 原生元素（字符串标签）；
6. 未知类型。

内置组件排在普通组件之前，因为内置组件通常也带有 `__setup` 形状，但必须走已注册的 mount / patch / unmount / serialize 协议。

## 组件挂载：setup 只执行一次

挂载组件时，运行时完成以下动作：

1. 过滤 `key` / `ref`，把剩余 props 包装为 **`shallowReactive`**；
2. 创建独立的 `EffectScope`、组件实例与 props；
3. 执行 `setup(props)`，取得返回的渲染函数；`setup` 期间会暂停依赖收集；
4. 用 `runEffect(update, { scheduler: queueJob })` 建立渲染 effect，并立即同步执行首次 mount；
5. 首次渲染完成后把 `mounted` 钩子放入 post 队列，并把组件 `ref` 绑定到实例。

setup 返回的必须是渲染函数。编译器会把直接返回 JSX 的函数改写为返回渲染函数；手写组件时可以自己返回 `() => <JSX />`。例如：

```tsx
// 编译器自动包装后的逻辑形态
import { defineComponent } from 'actview'

const Counter = defineComponent(
  function (props) {
    return () => <button>{props.label}</button>
  },
  'Counter',
)
```

整个生命周期中 `setup` 只执行一次。父组件重渲染只会更新这个实例的 props 并触发渲染 effect，不会重新创建实例。

## 组件更新：props + 渲染 effect

父组件重新渲染时，子组件节点的更新由 `runtime-dom` 的 `patchComponent` 处理，而组件的调度与生命周期由 `runtime-core` 的 `mountComponent` / `updateProps` 负责：

1. 父组件的渲染函数生成带新 props 的子组件 VNode；
2. `patchComponent` 浅比较新旧 props；有变化时调用 `updateProps`，把变更增量写入已有的 props 代理，并删除父组件不再传入的键；
3. `updateProps` 的写入会触发读取了相应 prop 的依赖，包括子组件的渲染 effect；随后 `instance.update()` 再把这个 effect 入队一次；
4. `queueJob` 会去重，因此两条路径不会造成重复渲染；子组件 effect 在微任务中执行渲染与 patch。

props 是 `shallowReactive`，所以顶层 prop 的变化可以被 `computed` / `watch` / 渲染函数追踪；嵌套对象不会被递归代理，除非该对象自身就是响应式对象。

读取 props 的时机有两个需要区分的点：

- `setup` 执行期间暂停依赖收集，所以在 `setup` 顶层直接读取 `props.x` 或把读取结果存入普通变量只是当次快照；需要响应式地派生或使用 props 时，使用 `computed(() => props.x)`、`watch(() => props.x, ...)`，或 `useProp` / `useProps`。组件 setup（自动编译函数或手动 `defineComponent` 的内联 setup）顶层的 `const { ... } = props` 解构例外：编译器会把它改写为响应式绑定。
- 渲染函数执行期间会正常收集依赖；在渲染函数中读取 `props.x` 会让该组件的渲染 effect 订阅这个 prop。

**父、子 effect 相互隔离。** 每个组件拥有自己的渲染 effect 和 `EffectScope`。`updateProps` 在写入父组件传入的新值前会暂停父组件 effect 的依赖收集，避免父 effect 误订阅子组件的 props；子组件内部状态变化只会触发子组件的渲染 effect。这样父组件更新 props 不会让子组件重新挂载，子组件局部更新也不会连带父组件重渲染。

### 调度与批处理

组件更新不在 `trigger` 调用栈中同步执行，而是进入微任务队列：

- 首次挂载由 `runEffect` 同步执行一次；之后的依赖触发把同一 effect 交给 `queueJob`。
- `queueJob` 对 effect 去重，并按创建序 id 升序插入；父组件的 effect 先于子组件执行。
- 队列通过 `Promise.resolve().then(flushJobs)` 刷新；同一轮对状态的多次写入只触发一次组件渲染。
- `trigger` 同时还会驱动 `watch` 的 `pre` / `post` 队列；`pre` 在组件 job 之前执行，`post` 在渲染提交后执行。
- 调度器为每个回调做异常隔离，并带有递归更新检测；`nextTick()` 返回本轮 flush 完成后的 Promise。

`onBeforeUpdate` 在重渲染前同步执行；`mounted` / `updated` / `unmounted` 进入 post 渲染队列，因此在 `mount()` 同步返回时 `onMounted` 可能尚未执行，需要 `await nextTick()` 后再断言 DOM 或生命周期结果。

## patch：挂载、更新、替换

`patch(oldVNode, newVNode, container)` 是 `runtime-dom` 中的更新入口：

| 情况 | 处理 |
| --- | --- |
| `oldVNode == null` | 挂载新 VNode |
| `newVNode == null` | 卸载旧 VNode |
| 新旧是同一个对象 | 直接短路，不重复创建 DOM |
| `type` 与 `key` 都相同 | 复用节点，按类型分派更新 |
| 其余情况 | 卸载旧节点，在相同位置挂载新节点 |

`type` / `key` 相同时，`patchVNode` 按类型分派：

- **内置组件**：调用注册表中的 `patch` 协议；
- **组件**：复用旧实例，按需更新 props；
- **文本**：复用或创建文本节点，空文本不保留 DOM；
- **Fragment**：自身没有宿主节点，只 diff children；
- **原生元素**：复用 DOM 元素，比较 props 与 children。

### children diff

children 先被规范化为一层 VNode 列表。若新旧 children 引用相同、且旧 VNode 已缓存列表，会直接跳过整个 diff（编译器生成的静态 children 常用这种优化）。

**同索引 diff**：新列表中没有 `key` 时，按索引逐项更新。挂载新节点时，渲染器会寻找“旧列表这一项之后仍在当前容器中的真实 DOM”作为锚点，避免 `Fragment` 没有自身节点导致兄弟位置错乱。

**keyed diff**：新列表中只要出现带 `key` 的 VNode，就进入 keyed 分支：

1. 建立旧 `key → index` 映射；没有 `key` 的旧节点也按出现顺序单独登记；
2. 遍历新列表：命中旧 `key` 的节点执行 patch 复用；无 `key` 的新节点按顺序复用无 `key` 的旧节点；其余节点创建；
3. 卸载没有被复用的旧节点；
4. 对复用旧节点在旧列表中的下标求**最长递增子序列（LIS）**；
5. 从后往前处理新列表：新节点移到正确位置；不在 LIS 上的复用节点按需移动；在 LIS 上的节点保持原位不动。

因此列表重排不会先整体删除再重建，而是复用实例与 DOM，只做必要移动。组件的子树可能包含多个真实 DOM（例如根为 Fragment），渲染器会收集子树的全部宿主节点再调整顺序。

### props 与事件

`patchProps` 会删除旧 props 中已不存在的键，跳过 `children` / `ref`；新 props 中值未变化（`Object.is`）的键不重写 DOM。常见处理：

- 事件名使用 camelCase，如 `onClick`、`onInput`、`onMouseDown`；实现会转成小写 DOM 事件名。支持 `Capture` / `Passive` 后缀（如 `onClickCapture`、`onScrollPassive`）。
- 同一元素同一事件使用一个 invoker：更新 handler 时只替换内部回调，不重复 `addEventListener`；传 `null` / `undefined` 时解绑。
- 对 `input` / `textarea`，`onChange` 监听的是 `input` 事件；`select` 使用 `change`。
- `class` / `className` 先归一化再写入；SVG 元素的 class 走属性设置，避免只读 `className` 报错。
- `style` 支持字符串与对象，CSS 变量走 `setProperty`；对象中消失的样式键会被清理。
- `value` / `checked` / `disabled` / `readonly` / `defaultValue` / `defaultChecked` 走 property 语义，并处理受控表单。
- 受控输入仅在值变化时写入 `el.value`，框架不保存或恢复旧选区；光标按浏览器默认行为处理（通常移到末尾）。需要保留选区时由组件自行记录并恢复。
- `aria-*` / `data-*` 的布尔值输出为 `"true"` / `"false"`；其余属性统一由共享的 `resolveAttr` 规则决定输出方式。
- `dangerouslySetInnerHTML` 直接写入 HTML，并忽略 children。

## 根节点属性合并

根节点属性透传已经默认实现。每次组件 render 完成后、子树进入 patch 之前，`runtime-core` 会调用 `applyInheritAttrsToRoot`（当前实现位于 `runComponentRender` 之后、`patch` 之前），先做**根 VNode 属性合并**，把允许的属性镜像到组件的唯一根节点。

- 默认白名单是 `class`、`style`、`data-v-*`；可以通过 `app.setConfig({ inheritAttrs })` 修改，设为 `false` 可以关闭。
- 被选中的属性仍保留在组件 props 的原始值中；合并只作用于根 VNode 的 props，不修改 `instance.props`。
- 只有唯一根节点才会合并：根节点为组件时继续沿组件链向下；根节点为 Fragment 时，若展平后恰好一个可渲染子节点则继续向下。
- 多根 Fragment、文本、内置组件或未知类型不自动合并，原样返回。
- `class` 与 `className` 按同一语义合并去重；`style` 与根节点自身样式合并，传入的同名属性优先；其余白名单属性直接合并到根节点。
- `data-v-*` 只是白名单中的一个属性模式。它不生成作用域 CSS，也不等同于 scoped CSS 编译器能力。

```ts
const app = createApp(App)
app.setConfig({
  inheritAttrs: ['class', 'style', 'data-v-*'],
})
app.mount('#app')
```

## 卸载与内置组件

组件卸载时，`runtime-core` 会：

1. 同步执行 `onBeforeUnmount`；
2. 停止组件的 `EffectScope` 与渲染 effect，setup 期间创建的 watch 等副作用随之停止；
3. 卸载子树；
4. 把 `unmounted` 放入 post 队列，并移除子树对应的全部 DOM。

`runtime-dom` 的 `unmount` 还会优先检查 VNode 元数据：

- `__keepAlive`：来自 `KeepAlive` 的缓存分支。卸载不会销毁实例，而是把 DOM 移入隐藏容器、保留 effect、触发 `deactivated`，并可按 `max` 淘汰最旧缓存；
- `__transitionGroup`：列表项删除时先播放 leave 过渡，再延迟执行真正的移除；
- 内置组件：按注册的 `unmount` 协议处理，例如 `Teleport` / `Transition` 等由 `@actview/components` 注册的实现。

组件和元素卸载后会把模板 `ref` 置空；`vnode` 中的 `key` / `ref` 不会进入子组件 props。

## 服务端渲染的同与不同

`@actview/server-renderer` 不依赖 DOM，但复用了组件运行时：

- 与客户端共用 `createComponentProps`、`createComponentSetupState`、`runComponentSetup`、`runComponentRender`；
- 使用同一个 `resolveVNodeKind` 分派 Fragment / 文本 / 内置组件 / 组件 / 元素；
- 使用同一个 `applyInheritAttrsToRoot` 应用根节点属性透传；
- SSR 中 `props` 是普通对象而不是 `shallowReactive` 代理，也没有渲染 effect；每次序列化执行一次 `setup` 与 `render`，通过 `renderToString` / `renderToStringAsync` 输出 HTML，`onServerPrefetch` 用于数据预取。

因此，理解客户端渲染的 setup / render 二分与 VNode 分派，同样适用于阅读 SSR 实现。

## 下一步

- [响应式原理](./reactivity-in-depth)：track / trigger、批处理与 EffectScope
- [渲染函数与 JSX](./render-function)：JSX 运行时、VNode 构造与底层 patch API
- [编译器与构建](./compiler)：组件自动包装与 JSX 转换
- [根节点属性透传](/guide/components/attrs-fallthrough)
- [响应式基础](/guide/essentials/reactivity)
