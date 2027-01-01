---
description: Transition：为单个子节点提供 CSS 类或 JS 钩子过渡；TransitionGroup 仅支持按 name 做列表移除动画。
---

# Transition {#transition}

`Transition` 为**单个子节点**的插入与移除播放进入或离开过渡。它支持两种方式：

- CSS 类模式：按 `name` 生成过渡类，由样式表定义动画；
- JS 钩子模式：通过 `onEnter(el, done)` / `onLeave(el, done)` 完全接管对应阶段。

`Transition` 只处理一个子节点；如果需要完整的列表过渡组件，见本文末尾的 [TransitionGroup](#transitiongroup)。

## 基本用法

```tsx
import { ref, Transition } from 'actview'

export function Fade() {
  const show = ref(true)

  return (
    <div>
      <button onClick={() => (show.value = !show.value)}>切换</button>

      <Transition name="fade">
        {show.value && <p class="fade-box">内容</p>}
      </Transition>
    </div>
  )
}
```

对应的样式：

```css
.fade-box {
  transition: opacity 300ms;
}

.fade-enter-from {
  opacity: 0;
}

.fade-enter-active {
  transition: opacity 300ms;
}

.fade-enter-to {
  opacity: 1;
}

.fade-leave-from {
  opacity: 1;
}

.fade-leave-active {
  transition: opacity 300ms;
}

.fade-leave-to {
  opacity: 0;
}
```

`name` 是类名前缀，未传时使用默认值 `v`，即 `v-enter-from`、`v-leave-active` 等。

## CSS 类模式

| 阶段 | 添加的类 |
| --- | --- |
| 进入 | `{name}-enter-from`、`{name}-enter-active`，随后切换为 `{name}-enter-to` |
| 离开 | `{name}-leave-from`、`{name}-leave-active`，随后切换为 `{name}-leave-to` |

具体时序如下：

1. **进入**：新节点插入后同步加上 `enter-from` 与 `enter-active`；经过两次 `requestAnimationFrame` 后移除 `enter-from`、加上 `enter-to`；等待过渡结束后移除 `enter-to` 与 `enter-active`。
2. **离开**：先加上 `leave-from` 与 `leave-active`，同样经过两次 `requestAnimationFrame` 后切换到 `leave-to`；过渡结束后才真正移除节点。

过渡时长按以下顺序确定：

- 显式传入 `duration`（单位毫秒）时使用该值；
- 否则读取元素计算样式中的 `transition-duration`（秒）并换算为毫秒；
- 时长不大于 0 时，双 rAF 后直接完成，不等待计时器。

CSS 模式监听的是 `transitionend`，并带有 `时长 + 100ms` 的兜底定时器；它不读取 `animation-duration`，也不监听 `animationend`。

::: tip 离开阶段的读取时点
当前实现在添加 `{name}-leave-from` / `{name}-leave-active` **之前**读取元素已有的 `transition-duration`。如果时长只写在 `{name}-leave-active` 上，离开阶段读到的时长可能为 0。请把过渡时长也写在元素已有的基础类上（例如示例中的 `.fade-box`），或者显式传入 `duration`。进入阶段是在添加 `{name}-enter-active` 之后读取时长。
:::

### 显式指定时长

```tsx
<Transition name="fade" duration={300}>
  {show.value && <p class="fade-box">内容</p>}
</Transition>
```

`duration` 会覆盖从 CSS 计算样式读取的时长，但过渡类仍按 `name` 生成。

## `mode="out-in"`

```tsx
import { ref, Transition } from 'actview'

function PanelA() {
  return <div class="panel-a">A</div>
}

function PanelB() {
  return <div class="panel-b">B</div>
}

export function Switcher() {
  const showA = ref(true)

  return (
    <div>
      <button onClick={() => (showA.value = !showA.value)}>切换</button>

      <Transition name="fade" mode="out-in">
        {showA.value ? <PanelA /> : <PanelB />}
      </Transition>
    </div>
  )
}
```

`mode="out-in"` 会等旧节点完成离开动画并卸载之后，再挂载和进入新节点。

当前实现只为 `"out-in"` 提供了专用分支；其他 `mode` 取值都采用默认行为：新节点先挂载并进入，旧节点同时离开。

## `appear`

默认情况下，`Transition` 首次挂载时不会播放进入动画。传入 `appear` 可以让首次挂载也执行进入：

```tsx
<Transition name="fade" appear>
  <p class="fade-box">首次挂载就淡入</p>
</Transition>
```

`appear` 只控制 `Transition` 自身的首次挂载。挂载之后，子节点被条件渲染插入或替换时，进入动画仍会正常执行。水合既有 SSR DOM 时不会重放 `appear`。

## JS 钩子

提供 `onEnter` 或 `onLeave` 后，对应阶段由 JS 钩子接管，不再添加 CSS 类，也不再读取 `duration` 或 `transition-duration`。

```tsx
<Transition
  appear
  onBeforeEnter={(el: Element) => {
    console.log('准备进入', el)
  }}
  onEnter={(el: Element, done: () => void) => {
    const animation = el.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 300 },
    )
    animation.onfinish = done
  }}
  onAfterEnter={(el: Element) => {
    console.log('进入完成', el)
  }}
  onBeforeLeave={(el: Element) => {
    console.log('准备离开', el)
  }}
  onLeave={(el: Element, done: () => void) => {
    const animation = el.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 300 },
    )
    animation.onfinish = done
  }}
  onAfterLeave={(el: Element) => {
    console.log('离开完成', el)
  }}
>
  <div class="box">内容</div>
</Transition>
```

| 钩子 | 调用时机 |
| --- | --- |
| `onBeforeEnter(el)` | 进入阶段开始前；仅在提供 `onEnter` 时调用 |
| `onEnter(el, done)` | 接管进入阶段；调用 `done()` 后触发 `onAfterEnter` |
| `onAfterEnter(el)` | `onEnter` 的 `done()` 被调用时 |
| `onBeforeLeave(el)` | 离开阶段开始前；仅在提供 `onLeave` 时调用 |
| `onLeave(el, done)` | 接管离开阶段；调用 `done()` 后触发 `onAfterLeave` 并移除节点 |
| `onAfterLeave(el)` | `onLeave` 的 `done()` 被调用时 |

注意：

- `onEnter` / `onLeave` 只在对应阶段存在钩子时才被调用；单独提供 `onBeforeEnter` 或 `onBeforeLeave` 不会生效。
- 使用钩子时必须调用 `done()`。进入阶段不调用 `done()` 只会让 `onAfterEnter` 不触发；离开阶段不调用 `done()` 则节点不会被移除。
- 进入与离开可以分别选择 CSS 或 JS：例如只在离开阶段提供 `onLeave` 时，进入仍然使用 CSS 类。

## 限制

- `Transition` 只支持单个子节点。传入多个可渲染子节点时会告警，并且只处理第一个。
- `mode` 目前只对 `"out-in"` 做特殊处理。
- JS 钩子的 `done` 没有自动超时或兜底，需要由动画或异步逻辑主动调用。

## TransitionGroup {#transitiongroup}

`TransitionGroup` 用于列表项移除时的延迟动画。当前实现只接受 `name` 一个 prop：它根据 `name` 给被移除的列表项播放离开过渡，动画结束后再移除 DOM。它不提供进入动画、移动动画、`appear`、`mode`、`duration`、JS 钩子或额外的标签容器。

```tsx
import { reactive, TransitionGroup } from 'actview'

export function List() {
  const items = reactive([1, 2, 3])

  return (
    <div>
      <button onClick={() => items.shift()}>移除首项</button>

      <TransitionGroup name="list">
        {items.map((item) => (
          <div key={item} class="list-item">
            {item}
          </div>
        ))}
      </TransitionGroup>
    </div>
  )
}
```

```css
.list-item {
  transition: opacity 200ms;
}

.list-leave-from {
  opacity: 1;
}

.list-leave-active {
  transition: opacity 200ms;
}

.list-leave-to {
  opacity: 0;
}
```

- 删除列表项时，该项先播放离开过渡，结束后才被真正移除；动画期间项仍在 DOM 中。
- 新增列表项会立即挂载，不会播放进入动画。
- `TransitionGroup` 以 Fragment 形式渲染 children，不会额外创建一个包裹元素。
- 未传 `name` 时，离开类同样使用默认前缀 `v`。
- 组件卸载会延迟到离开动画结束后发生。
- `TransitionGroup` 没有 `duration`；离开时长在添加离开类之前读取，因此请把 `transition` 时长写在列表项已有的基础类上（例如 `.list-item`），否则会按读到的 0 时长在双 rAF 后直接移除。

## SSR 与水合

`Transition` 在 SSR 中直接序列化子节点。客户端水合时会复用已有的子节点 DOM，并跳过 `appear` 的进入动画；之后子节点的条件移除仍会正常播放离开动画。`TransitionGroup` 在服务端同样输出列表项，移除动画只发生在客户端。参见[服务端渲染与水合](/guide/scaling-up/ssr)。

## 下一步

- [Teleport](/guide/built-ins/teleport)：把内容传送到组件树之外
- [KeepAlive](/guide/built-ins/keep-alive)：缓存组件实例
- [服务端渲染与水合](/guide/scaling-up/ssr)：水合时的过渡行为
