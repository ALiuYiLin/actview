---
description: Teleport：把子树 DOM 传送到指定容器，支持目标切换、SSR 内联与水合迁移。
---

# Teleport {#teleport}

`Teleport` 把子节点的真实 DOM 渲染到组件树之外的容器，常用于模态框、浮层和全局提示。组件逻辑仍然属于原位置：状态、事件、Context 和生命周期都没有变化，只是 DOM 的挂载点变了。

## 基本用法

```tsx
import { ref, Teleport } from 'actview'

export function Modal() {
  const open = ref(false)

  return (
    <div>
      <button onClick={() => (open.value = true)}>打开弹窗</button>

      {open.value && (
        <Teleport to="#modal-root">
          <div class="modal-mask">
            <div class="modal">
              <p>这是弹窗内容</p>
              <button onClick={() => (open.value = false)}>关闭</button>
            </div>
          </div>
        </Teleport>
      )}
    </div>
  )
}
```

页面上需要事先准备目标容器，例如在入口 HTML 中放置 `<div id="modal-root"></div>`。

Teleport 不会为目标容器创建额外的包裹元素，子节点会直接挂载到目标节点下。弹窗的事件和响应式更新仍然由原来的 `Modal` 组件负责。

## `to` 的取值

| `to` | 行为 |
| --- | --- |
| CSS 选择器字符串，例如 `"#modal-root"` | 通过 `document.querySelector` 解析目标元素 |
| DOM 元素 | 直接使用该元素作为目标容器 |
| `null` 或未传 | 渲染在当前挂载容器内，也就是内联渲染 |

::: warning 目标容器必须存在
当 `to` 是选择器时，Teleport 会在挂载或更新时解析目标。普通客户端挂载时找不到目标会告警并跳过内容的渲染；水合时找不到目标则会告警并让内容保留在 SSR 的内联位置。请确保目标节点先于 Teleport 挂载。
:::

## 切换目标

当 `to` 的值来自响应式状态时，目标变化后已经挂载的 DOM 会整体迁移到新目标，已有组件实例不会被重建：

```tsx
import { reactive, Teleport } from 'actview'

export function MovePanel() {
  const state = reactive({ target: '#panel-a' })

  return (
    <div>
      <button onClick={() => (state.target = '#panel-b')}>切换目标</button>

      <Teleport to={state.target}>
        <p class="panel">我会跟随目标迁移</p>
      </Teleport>
    </div>
  )
}
```

把 `to` 改回 `null` 或未传，也会把内容移回当前容器。后续针对子节点的属性更新、事件和响应式更新会继续作用于迁移后的 DOM。

## 事件与状态

Teleport 只改变 DOM 的挂载位置，不建立新的组件作用域。事件 prop 仍然使用 camelCase，例如 `onClick`、`onInput`、`onChange`：

```tsx
<Teleport to="body">
  <button onClick={() => count.value++}>计数：{count.value}</button>
</Teleport>
```

`count` 仍然是当前组件 setup 中的响应式状态。Teleport 被条件渲染移除或所在组件卸载时，传送出去的 DOM 也会从目标容器中移除。

## SSR 与水合

服务端没有可用的浏览器 DOM，因此 Teleport 在 SSR 中不会解析 `to`，而是把子节点**内联**序列化在声明位置：

```tsx
// App 中声明 <Teleport to="#modal-root"><p class="modal">内容</p></Teleport>
const html = renderToString(<App />)
// 输出中 "modal" 位于 App 的原始层级，而不是目标容器
```

客户端使用 `createApp(App).mount(container, { hydrate: true })` 水合时，会先为内联位置配好既有节点并绑定事件，再把真实 DOM 移动到目标容器。目标不存在时输出告警，并保留内容在原位；`to` 为 `null` 时不会移动。事件绑定和响应式更新在移动后仍然有效。

完整流程见[服务端渲染](/guide/scaling-up/ssr)。

## 下一步

- [Transition](/guide/built-ins/transition)：进入与离开过渡
- [KeepAlive](/guide/built-ins/keep-alive)：缓存组件实例
- [服务端渲染与水合](/guide/scaling-up/ssr)：SSR 中的内联输出与迁移
