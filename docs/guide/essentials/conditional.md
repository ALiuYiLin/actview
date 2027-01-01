---
description: 在 JSX 中实现条件渲染：逻辑与、三元表达式、函数分支与 display 切换。
---

# 条件渲染 {#conditional}

ActView 没有 `v-if` / `v-show` 指令，条件渲染直接使用 JSX 表达式。

## `&&`：渲染或什么都不渲染

条件为真时渲染元素，为假时得到 `false`（不输出内容）：

```tsx
import { ref } from 'actview'

export function Notification() {
  const hasMessage = ref(false)

  return (
    <div>
      {hasMessage.value && <p>你有一条新消息！</p>}
      <button onClick={() => (hasMessage.value = !hasMessage.value)}>
        切换消息
      </button>
    </div>
  )
}
```

::: warning 注意数字 `0`
JSX 会忽略 `null`、`undefined` 和布尔值，但数字 `0` 会被渲染成文本。`{count.value && <p>…</p>}` 在 `count` 为 `0` 时会显示 `0`。当条件本身可能是数字时，请写成比较表达式：

```tsx
{count.value > 0 && <p>有 {count.value} 条</p>}
```

:::

## 三元表达式：二选一

```tsx
import { ref } from 'actview'

export function Status() {
  const isLoggedIn = ref(false)

  return (
    <div>
      {isLoggedIn.value ? (
        <p>欢迎回来！</p>
      ) : (
        <button onClick={() => (isLoggedIn.value = true)}>登录</button>
      )}
    </div>
  )
}
```

## 多分支：提取渲染函数

分支较多时，把判断提取成一个返回 JSX 的函数，在组件中调用：

```tsx
import { ref } from 'actview'

export function RoleBadge() {
  const role = ref<'admin' | 'user' | 'guest'>('guest')

  function renderRole() {
    if (role.value === 'admin') return <p>管理员</p>
    if (role.value === 'user') return <p>普通用户</p>
    return <p>访客</p>
  }

  return <div>{renderRole()}</div>
}
```

`renderRole` 在组件 render 期间执行，读取 `role.value` 时会正常收集依赖。它只是普通函数，不是组件，也不会被编译器包装。

## 条件展示与 `v-show`

`v-show` 通过 CSS 的 `display` 切换可见性。ActView 没有内置指令，可以直接控制 `style`：

```tsx
import { ref } from 'actview'

export function Collapsible() {
  const visible = ref(true)

  return (
    <div>
      <div style={{ display: visible.value ? 'block' : 'none' }}>内容区域</div>
      <button onClick={() => (visible.value = !visible.value)}>折叠</button>
    </div>
  )
}
```

如果希望元素仍然占用布局空间、只切换可见性，可以改用 `visibility`；如果元素应从可访问性树中隐藏，请使用 `hidden` 属性或 `&&` 条件渲染。

## 下一步

- [列表渲染](/guide/essentials/list)：`map` + `key` 渲染列表
- [类与样式](/guide/essentials/class-and-style)：条件类名与样式
- [渲染机制](/guide/in-depth/rendering-mechanism)：条件分支切换时的节点复用与卸载
