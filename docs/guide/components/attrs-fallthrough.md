---
description: 根节点属性透传：全局 inheritAttrs 白名单、class/style 合并与唯一根规则。
---

# 根节点属性透传 {#attrs-fallthrough}

ActView 会把组件 props 中满足白名单的属性，在渲染时**镜像合并到组件的唯一根节点**。默认白名单是 `class`、`style` 和 `data-v-*`。这只是渲染期的镜像：属性仍然完整保留在组件 props 中，不会被删除或改写，也没有单独的 `attrs` 对象。

## 默认行为

```tsx
function Button(props: { children?: any }) {
  return <button class="btn">{props.children}</button>
}

export function App() {
  return (
    <Button class="btn-primary" style={{ marginTop: '8px' }} data-v-button="">
      保存
    </Button>
  )
}
```

渲染出的 `<button>` 根节点会得到：

- `class="btn btn-primary"`：根节点自身的 `class` 与传入的 `class` 合并；
- `style="margin-top: 8px"`：传入的 `style` 合并到根节点；
- `data-v-button=""`：`data-v-*` 作为独立属性叠加。

同时，`Button` 的 props 中仍然可以读到 `class: 'btn-primary'`、`style: { marginTop: '8px' }`、`data-v-button: ''`。属性在组件内部的原值不会因为透传而改变。父组件更新这些属性时，子组件和根节点的属性也会同步更新。

## 合并规则

| 属性 | 合并行为 |
| --- | --- |
| `class` / `className` | 合并根节点与传入的 class，按空白切分并去重；根节点自身的 class 在前，传入的 class 追加在后。`className` 与 `class` 按同一个语义属性处理 |
| `style` | 合并根节点与传入的 style；同名声明冲突时**传入的值优先**。两者都是纯对象时做浅合并；其他形式（例如字符串）按 CSS 文本拼接，传入的样式在后 |
| `data-v-*` | 作为独立属性叠加：根节点与传入的不同 `data-v-*` 属性都保留；同名时传入值生效 |
| 其他白名单中的精确属性名 | 用传入值覆盖根节点上的同名属性 |
| `key` / `ref` / `children` | 不参与透传 |

`class` 去重示例：根节点是 `class="btn active"`、父组件传 `class="active primary"`，最终根节点得到 `class="btn active primary"`，重复的 `active` 只出现一次。

## 配置白名单

透传策略只能通过应用级配置修改：

```tsx
const app = createApp(App)
app.setConfig({ inheritAttrs: false })
app.mount('#app')
```

```tsx
const app = createApp(App)
app.setConfig({ inheritAttrs: ['data-v-*', 'title'] })
app.mount('#app')
```

- 默认值：`['class', 'style', 'data-v-*']`。
- `inheritAttrs: false`：关闭自动透传。
- 传入数组：**覆盖**默认白名单，而不是追加。上面第二个例子中，`class` 和 `style` 不再透传，`title` 会透传。
- 模式支持精确属性名和尾部 `*` 前缀匹配（如 `data-v-*`）；单独的 `*` 匹配所有属性。`className` 在匹配时归一为 `class`。
- `key`、`ref`、`children` 即使出现在白名单中也不会被透传。
- 请在 `mount` 之前完成配置。

::: warning 只能全局配置
当前没有组件级的 `inheritAttrs` 选项：`ComponentOptions` 只有 `setup` 与 `name`，不能通过组件参数或选项关闭某个组件的透传。配置入口只有 `app.setConfig({ inheritAttrs })`，作用域是整个应用。
:::

## 透传目标：唯一根

属性只会合并到能够确定唯一根节点的渲染结果上：

| 组件 render 返回的根 | 是否透传 |
| --- | --- |
| 单个原生元素 | 是，合并到该元素 |
| 单个组件 | 是，合并到该组件 VNode 的 props，并沿着它的唯一根继续向下传递 |
| 展开后只有一个可渲染节点的 Fragment | 是，继续向下找到那个节点；可以穿过嵌套 Fragment 或数组 |
| 多个根节点 | 否 |
| Text 节点 | 否 |
| 内置组件节点（Builtin，如 `Teleport`、`Transition`） | 否 |
| 其他特殊节点 | 否 |

「可渲染节点」不包括 `null`、`undefined`、布尔值和空字符串；数组会先被展平。组件 render 返回数组时按 Fragment 规则处理，因此同样适用上面的唯一节点规则。

多根组件不会自动套用属性：

```tsx
function Pair() {
  return (
    <>
      <span>a</span>
      <span>b</span>
    </>
  )
}

// class 不会自动落到任何一个 span 上；props.class 仍然存在
<Pair class="highlight" />
```

根节点是组件时，透传会沿组件链继续：

```tsx
function Leaf() {
  return <div class="leaf">leaf</div>
}

function Middle() {
  return <Leaf data-v-middle="" />
}

export function App() {
  return <Middle class="from-app" data-v-app="" />
}
```

最终 `div.leaf` 的 class 为 `leaf from-app`，同时带有 `data-v-app` 与 `data-v-middle`；`Leaf` 的 props 中也能读到 `class: 'from-app'` 和两个 `data-v-*` 属性。

## 白名单之外的属性

不在白名单中的属性（例如 `title`、`data-x`、事件处理器）默认只留在 props 中，不会自动落根。需要它们出现在 DOM 上时，由子组件显式绑定或展开：

```tsx
function Panel(props: any) {
  return (
    <div {...props} class="panel">
      {props.children}
    </div>
  )
}
```

```tsx
<Panel class="extra" title="面板标题" data-x="1" />
```

根节点最终会得到 `class="panel extra"`、`title="面板标题"` 与 `data-x="1"`：`title` / `data-x` 来自显式展开，`class` 则仍由根节点自身与传入值合并。`key` / `ref` / `children` 不会因为展开而进入 DOM 属性。

## Props 与 scopedId

透传不会从 props 中移除任何键。它不会处理 `scopedId` 的特殊逻辑：`scopedId` 只是一个普通 prop，不在默认白名单中，因此默认不会出现在根节点上。需要它落根时，请显式绑定到元素，或把 `scopedId` 加入白名单。

## 客户端、SSR 与水合

客户端挂载、SSR 的 `renderToString` / `renderToStringAsync` 以及水合使用同一套根节点识别与属性合并逻辑。因此服务端输出的根节点属性与客户端一致，水合时会复用既有 DOM。相关细节见[服务端渲染](/guide/scaling-up/ssr)。

## 下一步

- [Props](/guide/components/props)：属性的完整来源与 props 的响应式行为
- [组件事件](/guide/components/events)：事件回调为什么不默认落根
- [服务端渲染](/guide/scaling-up/ssr)：SSR 与水合
- [编译器与构建](/guide/in-depth/compiler)：组件的自动包装规则
