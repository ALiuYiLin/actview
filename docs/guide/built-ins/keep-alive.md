---
description: KeepAlive：缓存组件实例与 DOM，支持 include/exclude、max LRU 淘汰与 activated/deactivated 钩子。
---

# KeepAlive {#keep-alive}

`KeepAlive` 缓存被包裹组件的**实例与 DOM**。切换到其他组件时，缓存组件不会被销毁：`setup` 不会重新执行，组件内部状态和 DOM 都会保留；切回时直接从缓存恢复。

## 基本用法

```tsx
import { reactive, ref, KeepAlive } from 'actview'

function PanelA() {
  const count = ref(0)

  return (
    <div class="panel-a">
      面板 A：{count.value}
      <button onClick={() => count.value++}>+1</button>
    </div>
  )
}

function PanelB() {
  return <div class="panel-b">面板 B</div>
}

export function Tabs() {
  const state = reactive({ tab: 'a' })

  return (
    <div>
      <button onClick={() => (state.tab = 'a')}>A</button>
      <button onClick={() => (state.tab = 'b')}>B</button>

      <KeepAlive>
        {state.tab === 'a' ? <PanelA key="a" /> : <PanelB key="b" />}
      </KeepAlive>
    </div>
  )
}
```

切到面板 B 再切回 A 时，A 的计数仍然保留。

## 缓存键与命中

KeepAlive 使用子节点的 `key` 作为缓存键；没有 `key` 时使用解析后的组件类型，例如 `<component is={Comp} />` 使用 `Comp` 本身。建议为不同子节点提供稳定且唯一的 `key`：

```tsx
<KeepAlive>
  {state.tab === 'a' ? <PanelA key="a" /> : <PanelB key="b" />}
</KeepAlive>
```

命中缓存时，KeepAlive 的 render 返回缓存的 VNode：它更新当前 props、把缓存的 DOM 移回挂载容器，并让原实例重新渲染。因此组件 `setup` 不会重跑，DOM 节点也会复用。

## 缓存机制

1. 首次渲染时，KeepAlive 给子 VNode 打上缓存标记，子组件正常挂载；
2. 子节点被切走时，渲染器识别缓存标记，把组件的根 DOM 移入 KeepAlive 创建的隐藏容器，同时保留组件实例和响应式 effect；
3. 切回时命中缓存，复用原实例并恢复 DOM；
4. KeepAlive 自身卸载时，清空缓存并真正卸载所有缓存实例，此时被缓存组件的 `onBeforeUnmount` / `onUnmounted` 才会执行。

缓存中的组件并未被卸载，因此其响应式 effect 在隐藏期间仍然有效，状态变化会继续更新隐藏容器中的 DOM。

## include / exclude

`include` 只缓存名称匹配的子组件；`exclude` 排除名称匹配的子组件。两者都支持三种写法：

| 写法 | 示例 |
| --- | --- |
| 逗号分隔字符串 | `include="PanelA,PanelB"` |
| 数组 | `include={['PanelA', 'PanelB']}` |
| 正则表达式 | `exclude={/^Admin/}` |

数组元素也可以是字符串或正则表达式。字符串会在拆分后去除每一项两端的空白。

组件名称优先取解析后的组件对象上的 `name`。自动组件转换会传入函数名；手动定义时可以通过 `defineComponent(setup, 'PanelName')` 指定：

```tsx
import { defineComponent } from 'actview'

const PanelA = defineComponent(function (props: any) {
  return () => <div>{props.title}</div>
}, 'PanelA')
```

没有名称的组件无法被 `include` 命中。使用 `<component is={...} />` 时，匹配的是 `is` 指向的组件名称。

```tsx
<KeepAlive include="PanelA,PanelB" exclude={/^Admin/} max={2}>
  {state.tab === 'a' ? <PanelA key="a" /> : <PanelB key="b" />}
</KeepAlive>
```

未命中 `include` 或被 `exclude` 命中的子组件不会进入缓存，切换时按普通组件卸载。

## max 与 LRU 淘汰

`max` 限制最多缓存的实例数量。缓存命中会先把该项移动到最近使用的位置；新增缓存使数量超过 `max` 时，会按 LRU 淘汰最久未使用的缓存，并真正卸载对应组件实例。

```tsx
<KeepAlive max={2}>
  {state.tab === 'a' ? <PanelA key="a" /> : <PanelB key="b" />}
</KeepAlive>
```

被淘汰的组件再次出现时会重新执行 `setup` 并挂载，不再享有缓存状态。

## activated / deactivated

```tsx
import { onActivated, onDeactivated } from 'actview'

export function PanelA() {
  onActivated(() => {
    console.log('进入前台')
  })

  onDeactivated(() => {
    console.log('移入缓存')
  })

  return <div class="panel-a">面板 A</div>
}
```

| 时机 | 钩子 |
| --- | --- |
| 首次挂载完成 | `onActivated` |
| 从缓存恢复 | `onActivated` |
| 切换到其他节点、DOM 移入隐藏容器 | `onDeactivated` |
| 真正卸载（被淘汰或 KeepAlive 卸载） | `onBeforeUnmount` / `onUnmounted` |

这些钩子通过 post-render 队列执行，需要等待组件更新提交后才会触发。

## 约束与注意事项

- **子组件必须渲染单根元素**。KeepAlive 需要移动组件的根 DOM；返回多根 Fragment 的子组件不适合被缓存，请先用一个元素包裹。
- 缓存期间组件并未卸载，`onUnmounted` 不会触发，effect 也不会停止。需要在失活时停止副作用时，应放在 `onDeactivated` 中处理，并在 `onActivated` 中恢复。
- `max` 淘汰与 KeepAlive 卸载会真正卸载缓存实例，这是缓存组件执行 `onUnmounted` 的时机。
- **SSR**：当前 KeepAlive 的 setup 会通过 `document.createElement` 创建隐藏容器，因此不适用于没有 `document` 的 Node 服务端渲染。服务端应避免渲染它，或只在客户端使用。

## 下一步

- [Transition](/guide/built-ins/transition)：进入与离开过渡
- [Suspense 与 lazy](/guide/built-ins/suspense)：异步组件加载
- [状态管理](/guide/scaling-up/state-management)：跨组件共享状态
